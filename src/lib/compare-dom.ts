import {
  PRIORITY_KEYS,
  SPEC_GROUPS,
  isValidBuyUrl,
  type ComparableProduct,
  type RankedProduct,
  type VerdictResult,
} from './compare-verdict';
import { PRIORITY_LABELS } from './scoring';

export function escapeHtml(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderBuyLinksHtml(product: ComparableProduct): string {
  const hasAmazon = isValidBuyUrl(product.amazonUrl);
  const hasFlipkart = isValidBuyUrl(product.flipkartUrl);
  if (!hasAmazon && !hasFlipkart) return '';

  let btns = '';
  if (hasAmazon && product.amazonUrl) {
    btns += `<a href="${escapeHtml(product.amazonUrl.trim())}" target="_blank" rel="sponsored nofollow noopener" class="btn btn-secondary btn-sm">Buy on Amazon</a>`;
  }
  if (hasFlipkart && product.flipkartUrl) {
    btns += `<a href="${escapeHtml(product.flipkartUrl.trim())}" target="_blank" rel="sponsored nofollow noopener" class="btn btn-secondary btn-sm">Buy on Flipkart</a>`;
  }

  return (
    `<div class="buy-links-block">` +
    `<div class="buy-links-row">${btns}</div>` +
    `<p class="affiliate-note">Affiliate link: if you buy through this link, we may earn a small commission at no extra cost to you. Commissions never affect scores or winners.</p>` +
    `</div>`
  );
}

export function renderScoreBarsHtml(ranked: RankedProduct[], winnerId: string): string {
  return ranked
    .map(
      (r) =>
        `<div class="score-bar-row verdict-score-row">` +
        `<span class="verdict-score-name" title="${escapeHtml(r.product.fullName)}">${escapeHtml(r.product.model)}</span>` +
        `<div class="score-bar-track"><div class="score-bar-fill" style="width:${Math.round(r.match * 10)}%;${r.product.id === winnerId ? '' : 'opacity:0.45;'}"></div></div>` +
        `<span style="text-align:right;font-weight:800;">${r.match.toFixed(1)}</span>` +
        `</div>`
    )
    .join('');
}

export function renderVerdictHtml(verdict: VerdictResult, options: { includeScoreBars?: boolean } = {}): string {
  const { includeScoreBars = true } = options;
  const budgetNoteHtml = verdict.budgetNote
    ? `<p class="callout callout-amber" style="margin:0 0 12px;font-size:0.86rem;">${escapeHtml(verdict.budgetNote)}</p>`
    : '';

  const barsSection = includeScoreBars
    ? `<div style="margin-top:16px;">` +
      `<strong style="display:block;font-size:0.8rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--ink-subtle);margin-bottom:8px;">Match scores</strong>` +
      renderScoreBarsHtml(verdict.ranked, verdict.winner.product.id) +
      `</div>`
    : '';

  return (
    budgetNoteHtml +
    `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px;">` +
    `<span class="tag tag-accent">Winner</span>` +
    `<span class="tag">${escapeHtml(verdict.basisLabel)}</span>` +
    (verdict.isClose ? `<span class="tag tag-claim">Close call</span>` : '') +
    `</div>` +
    `<h4 class="verdict-title">${escapeHtml(verdict.winner.product.fullName)} <span class="verdict-price">(${escapeHtml(verdict.winner.product.priceDisplay)})</span></h4>` +
    `<p style="font-size:0.95rem;color:var(--ink);margin-bottom:14px;">${escapeHtml(verdict.reason)}</p>` +
    renderBuyLinksHtml(verdict.winner.product) +
    `<div class="verdict-cards-grid">` +
    `<div class="verdict-subcard">` +
    `<strong>What you give up</strong>` +
    `<span>${escapeHtml(verdict.giveUp)}</span>` +
    `</div>` +
    `<div class="verdict-subcard">` +
    `<strong>Best value pick</strong>` +
    `<span>${escapeHtml(verdict.bestValue.product.fullName)} (${escapeHtml(verdict.bestValue.product.priceDisplay)}, Value score ${verdict.bestValue.vfm.toFixed(1)}/10)</span>` +
    `</div>` +
    `</div>` +
    barsSection +
    `<p style="font-size:0.78rem;color:var(--ink-subtle);margin:12px 0 0;">Scores use disclosed specs only. Missing specs stay unknown, not zero. Commissions never affect scores or winners. <a href="/how-we-score/" style="color:var(--accent);text-decoration:underline;">See the exact formula</a>.</p>`
  );
}

export function renderPriorityChipsHtml(selectedPriorities: string[]): string {
  return PRIORITY_KEYS.map((key) => {
    const rankIdx = selectedPriorities.indexOf(key);
    const active = rankIdx >= 0;
    return (
      `<button type="button" class="priority-chip${active ? ' is-selected' : ''}" data-prio="${escapeHtml(key)}" aria-pressed="${active ? 'true' : 'false'}">` +
      (active ? `<span class="priority-chip-rank">${rankIdx + 1}</span>` : '') +
      `<span>${escapeHtml(PRIORITY_LABELS[key])}</span>` +
      `</button>`
    );
  }).join('');
}

export function renderSpecTableHeadHtml(items: ComparableProduct[]): string {
  return (
    `<tr><th class="spec-row-label">Specification</th>` +
    items
      .map(
        (p) =>
          `<th>` +
          `<a href="/earbuds/${encodeURIComponent(p.slug)}/" style="display:block;">` +
          `<span style="font-size:0.76rem;color:var(--accent);font-weight:700;">${escapeHtml(p.brand)}</span><br/>` +
          `<span style="font-size:1rem;color:var(--ink);">${escapeHtml(p.model)}</span>` +
          `</a>` +
          `<div style="font-size:0.86rem;font-weight:700;color:var(--ink-muted);margin-top:4px;">${escapeHtml(p.priceDisplay)}</div>` +
          `</th>`
      )
      .join('') +
    `</tr>`
  );
}

export function renderSpecTableBodyHtml(items: ComparableProduct[], diffOnly: boolean): string {
  let html = '';
  for (const group of SPEC_GROUPS) {
    const renderedRows: string[] = [];
    for (const row of group.rows) {
      const vals = items.map((p) => String(row.get(p)));
      const allSame = vals.every((v) => v.toLowerCase() === vals[0].toLowerCase());
      if (diffOnly && allSame) continue;
      renderedRows.push(
        `<tr class="${!allSame ? 'is-diff' : ''}">` +
          `<th class="spec-row-label">${escapeHtml(row.label)}</th>` +
          vals.map((v) => `<td>${escapeHtml(v)}</td>`).join('') +
          `</tr>`
      );
    }
    if (renderedRows.length > 0) {
      html += `<tr class="is-group"><td colspan="${items.length + 1}">${escapeHtml(group.title)}</td></tr>`;
      html += renderedRows.join('');
    }
  }

  if (!html) {
    html = `<tr><td colspan="${items.length + 1}">All displayed rows match between these earbuds.</td></tr>`;
  }
  return html;
}
