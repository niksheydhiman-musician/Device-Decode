// Zero-dependency build-time HTML transforms for rendered Markdown/prose bodies
// (compatible with Astro 7's default Satteri Markdown processor).
// 1. Wraps every <table> in an accessible horizontal scroll container.
// 2. Groups 2+ consecutive images (bare <img>, multiple <img> inside one <p>, or
//    adjacent image-only <p> blocks) into <div class="media-strip" data-count="N">.
//    Single standalone images and mixed text+image paragraphs stay untouched.
//    Prefix a group with <!-- stack --> (or wrap in data-layout="stack") to opt out.

const ATTR_PATTERN = `(?:"[^"]*"|'[^']*'|[^'">])*`;
const IMG_TAG = `<img\\b${ATTR_PATTERN}\\/?>`;
const LINKED_IMG = `<a\\b${ATTR_PATTERN}>\\s*${IMG_TAG}\\s*<\\/a>`;
const MEDIA_ITEM = `(?:${LINKED_IMG}|${IMG_TAG})`;
const STACK_COMMENT = `<!--\\s*stack\\s*-->`;
const IMAGE_PARA = `<p\\b${ATTR_PATTERN}>\\s*(?:${MEDIA_ITEM}\\s*)+<\\/p>`;
const BLOCK_TOKEN = new RegExp(
  `(${STACK_COMMENT})|(<div\\b${ATTR_PATTERN}\\bdata-layout=["']stack["']${ATTR_PATTERN}>[\\s\\S]*?<\\/div>)|(${IMAGE_PARA})|(${MEDIA_ITEM})`,
  'gi'
);
const ITEM_MATCH = new RegExp(MEDIA_ITEM, 'gi');

function wrapTables(html: string): string {
  return html.replace(
    /<table\b([^>]*)>([\s\S]*?)<\/table>/gi,
    '<div class="table-scroll prose-table-wrap" tabindex="0" role="region" aria-label="Scrollable table"><table$1>$2</table></div>'
  );
}

function extractMediaItems(fragment: string): string[] {
  return fragment.match(ITEM_MATCH) ?? [];
}

function buildStrip(items: string[], stacked: boolean): string {
  const count = items.length;
  const layoutAttr = stacked ? ' data-layout="stack"' : '';
  const scrollAttr = !stacked && count >= 3 ? ' data-scrollable="true"' : '';
  const label = stacked ? `Image stack (${count} images)` : `Image strip (${count} images)`;
  const inner = items.map((item) => `<span class="media-strip-item">${item}</span>`).join('');
  const hint =
    !stacked && count >= 3
      ? `<p class="media-strip-hint" aria-hidden="true">Swipe sideways to view all ${count} images</p>`
      : '';
  return `<div class="media-strip" data-count="${count}"${layoutAttr}${scrollAttr} role="region" aria-label="${label}" tabindex="0">${inner}</div>${hint}`;
}

function isInsideSkippedElement(html: string, index: number): boolean {
  // Avoid touching images nested inside explicit containers like <figure>, <pre>, <code>, or .media-strip
  const before = html.slice(0, index);
  const lastFigureOpen = before.lastIndexOf('<figure');
  const lastFigureClose = before.lastIndexOf('</figure>');
  if (lastFigureOpen > lastFigureClose) return true;
  const lastPreOpen = before.lastIndexOf('<pre');
  const lastPreClose = before.lastIndexOf('</pre>');
  if (lastPreOpen > lastPreClose) return true;
  return false;
}

export function groupConsecutiveImages(rawHtml: string): string {
  const tokens: Array<{
    start: number;
    end: number;
    kind: 'stack-marker' | 'explicit-stack' | 'media';
    raw: string;
    items: string[];
  }> = [];

  BLOCK_TOKEN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = BLOCK_TOKEN.exec(rawHtml)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    if (isInsideSkippedElement(rawHtml, start)) continue;

    if (match[1]) {
      tokens.push({ start, end, kind: 'stack-marker', raw: match[0], items: [] });
    } else if (match[2]) {
      tokens.push({ start, end, kind: 'explicit-stack', raw: match[0], items: [] });
    } else {
      const items = extractMediaItems(match[0]);
      if (items.length > 0) {
        tokens.push({ start, end, kind: 'media', raw: match[0], items });
      }
    }
  }

  if (tokens.length === 0) return rawHtml;

  const parts: string[] = [];
  let cursor = 0;
  let i = 0;

  while (i < tokens.length) {
    const tok = tokens[i];

    if (tok.kind === 'explicit-stack') {
      parts.push(rawHtml.slice(cursor, tok.end));
      cursor = tok.end;
      i += 1;
      continue;
    }

    let stacked = false;
    let groupStart = tok.start;
    let mediaStartIdx = i;

    if (tok.kind === 'stack-marker') {
      const next = tokens[i + 1];
      if (!next || next.kind !== 'media' || rawHtml.slice(tok.end, next.start).trim().length > 0) {
        // Standalone marker not immediately preceding images; leave intact
        parts.push(rawHtml.slice(cursor, tok.end));
        cursor = tok.end;
        i += 1;
        continue;
      }
      stacked = true;
      mediaStartIdx = i + 1;
    }

    // Collect consecutive media tokens separated only by whitespace
    const firstMedia = tokens[mediaStartIdx];
    const items = [...firstMedia.items];
    let groupEnd = firstMedia.end;
    let j = mediaStartIdx + 1;

    while (j < tokens.length && tokens[j].kind === 'media') {
      const gap = rawHtml.slice(groupEnd, tokens[j].start);
      if (gap.trim().length > 0) break;
      items.push(...tokens[j].items);
      groupEnd = tokens[j].end;
      j += 1;
    }

    if (items.length >= 2) {
      parts.push(rawHtml.slice(cursor, groupStart));
      parts.push(buildStrip(items, stacked));
      cursor = groupEnd;
      i = j;
    } else if (stacked) {
      // Single image after <!-- stack --> marker: strip comment, leave image untouched
      parts.push(rawHtml.slice(cursor, groupStart));
      parts.push(rawHtml.slice(firstMedia.start, firstMedia.end));
      cursor = groupEnd;
      i = j;
    } else {
      // Single standalone image: leave completely untouched
      parts.push(rawHtml.slice(cursor, groupEnd));
      cursor = groupEnd;
      i = j;
    }
  }

  parts.push(rawHtml.slice(cursor));
  return parts.join('');
}

export function transformProseHtml(rawHtml: string): string {
  return groupConsecutiveImages(wrapTables(rawHtml));
}
