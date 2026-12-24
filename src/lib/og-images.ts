import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import type { EarbudProduct, EarbudFormStyle } from './types';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const require = createRequire(import.meta.url);

// Brand palette mirrored from src/styles/global.css
const C = {
  bg: '#faf9f7',
  bgElev: '#ffffff',
  bgSoft: '#f2f0ec',
  bgTint: '#eef5f4',
  ink: '#14171a',
  inkMuted: '#4b545c',
  inkSubtle: '#66707a',
  border: '#e1ddd6',
  borderStrong: '#c8c2b8',
  accent: '#0f766e',
  accentSoft: '#ccfbf1',
  accentSoftInk: '#115e59',
  amber: '#b45309',
  amberSoft: '#fef3c7',
  amberInk: '#92400e',
  darkBg: '#0f1214',
  darkElev: '#161b1e',
  darkSoft: '#1d2327',
  darkBorder: '#283137',
  darkInk: '#eceff1',
  darkMuted: '#a4b0ba',
  darkAccent: '#2dd4bf',
  darkAmber: '#f59e0b',
};

type FontDef = {
  name: string;
  data: Buffer;
  weight: 400 | 500 | 600 | 700 | 800;
  style: 'normal';
};

let cachedFonts: FontDef[] | null = null;

function loadFonts(): FontDef[] {
  if (cachedFonts) return cachedFonts;
  const load = (specifier: string) => readFileSync(require.resolve(specifier));
  cachedFonts = [
    {
      name: 'Plus Jakarta Sans',
      data: load('@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-600-normal.woff'),
      weight: 600,
      style: 'normal',
    },
    {
      name: 'Plus Jakarta Sans',
      data: load('@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-700-normal.woff'),
      weight: 700,
      style: 'normal',
    },
    {
      name: 'Plus Jakarta Sans',
      data: load('@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-800-normal.woff'),
      weight: 800,
      style: 'normal',
    },
    {
      name: 'Plus Jakarta Sans Ext',
      data: load('@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-600-normal.woff'),
      weight: 600,
      style: 'normal',
    },
    {
      name: 'Plus Jakarta Sans Ext',
      data: load('@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-700-normal.woff'),
      weight: 700,
      style: 'normal',
    },
    {
      name: 'Plus Jakarta Sans Ext',
      data: load('@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-800-normal.woff'),
      weight: 800,
      style: 'normal',
    },
    {
      name: 'Inter',
      data: load('@fontsource/inter/files/inter-latin-400-normal.woff'),
      weight: 400,
      style: 'normal',
    },
    {
      name: 'Inter',
      data: load('@fontsource/inter/files/inter-latin-500-normal.woff'),
      weight: 500,
      style: 'normal',
    },
    {
      name: 'Inter',
      data: load('@fontsource/inter/files/inter-latin-600-normal.woff'),
      weight: 600,
      style: 'normal',
    },
    {
      name: 'Inter',
      data: load('@fontsource/inter/files/inter-latin-700-normal.woff'),
      weight: 700,
      style: 'normal',
    },
    {
      name: 'Inter Ext',
      data: load('@fontsource/inter/files/inter-latin-ext-400-normal.woff'),
      weight: 400,
      style: 'normal',
    },
    {
      name: 'Inter Ext',
      data: load('@fontsource/inter/files/inter-latin-ext-500-normal.woff'),
      weight: 500,
      style: 'normal',
    },
    {
      name: 'Inter Ext',
      data: load('@fontsource/inter/files/inter-latin-ext-600-normal.woff'),
      weight: 600,
      style: 'normal',
    },
    {
      name: 'Inter Ext',
      data: load('@fontsource/inter/files/inter-latin-ext-700-normal.woff'),
      weight: 700,
      style: 'normal',
    },
  ];
  return cachedFonts;
}

const FONT_BODY = 'Inter, Inter Ext';
const FONT_DISPLAY = 'Plus Jakarta Sans, Plus Jakarta Sans Ext, Inter Ext';

// Helper to build Satori virtual DOM nodes concisely
type VNode = {
  type: string;
  props: Record<string, any>;
};

function h(type: string, style: Record<string, any> = {}, children?: any, extraProps: Record<string, any> = {}): VNode {
  const props: Record<string, any> = { ...extraProps, style: { boxSizing: 'border-box', ...style } };
  if (children !== undefined) props.children = children;
  return { type, props };
}

function svg(viewBox: string, width: number, height: number, children: VNode[]): VNode {
  return {
    type: 'svg',
    props: {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox,
      width,
      height,
      fill: 'none',
      children,
    },
  };
}

function el(type: string, attrs: Record<string, any>): VNode {
  return { type, props: attrs };
}

function logoMark(dark = false, size = 38): VNode {
  const nColor = dark ? C.darkInk : C.ink;
  const sColor = dark ? C.darkAccent : C.accent;
  const w = size;
  const hPx = Math.round((size * 48) / 56);
  return h('div', { display: 'flex', alignItems: 'center', gap: 10 }, [
    svg('0 0 56 48', w, hPx, [
      el('path', { d: 'M8.5 34.5V16', stroke: nColor, strokeWidth: 5.6, strokeLinecap: 'round' }),
      el('path', {
        d: 'M8.5 23.2C8.5 17.5 12.6 14.8 16.9 14.8C21.4 14.8 24.4 17.8 24.4 23.6V34.5',
        stroke: nColor,
        strokeWidth: 5.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }),
      el('path', {
        d: 'M46.8 18.2C45.3 15.8 42.6 14.8 39.2 14.8C34.9 14.8 32 16.9 32 19.7C32 23 35.6 23.9 39.6 24.7C43.6 25.5 47.4 26.6 47.4 30.2C47.4 33.4 44.1 35.2 39.4 35.2C35.7 35.2 32.9 34 31.2 31.5',
        stroke: sColor,
        strokeWidth: 5.4,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }),
      el('line', { x1: 16, y1: 42, x2: 40, y2: 42, stroke: sColor, strokeWidth: 2.6, strokeLinecap: 'round', opacity: 0.55 }),
    ]),
    h(
      'div',
      {
        display: 'flex',
        fontFamily: FONT_DISPLAY,
        fontWeight: 800,
        fontSize: 30,
        letterSpacing: '-0.04em',
        color: nColor,
      },
      ['nik', h('span', { color: sColor }, 'spec')]
    ),
  ]);
}

function titleFontSize(text: string, max = 56, min = 32): number {
  const len = text.trim().length;
  if (len <= 32) return max;
  if (len <= 48) return Math.max(min, max - 6);
  if (len <= 64) return Math.max(min, max - 12);
  if (len <= 82) return Math.max(min, max - 18);
  return min;
}

function shortModelFontSize(text: string): number {
  const len = text.trim().length;
  if (len <= 16) return 60;
  if (len <= 24) return 50;
  if (len <= 34) return 42;
  return 34;
}

function vsNameFontSize(text: string, count: number): number {
  const len = text.trim().length;
  if (count >= 3) {
    if (len <= 18) return 28;
    if (len <= 28) return 24;
    return 20;
  }
  if (len <= 18) return 40;
  if (len <= 26) return 34;
  if (len <= 36) return 29;
  return 25;
}

function sanitizeLabel(text: string): string {
  return text.replace(/[\u2013\u2014]/g, ', ').replace(/\s+/g, ' ').trim();
}

function pickTopicKey(title: string, category: string): string {
  const hay = `${title} ${category}`.toLowerCase();
  if (hay.includes('anc') || hay.includes('noise cancel')) return 'anc';
  if (hay.includes('codec') || hay.includes('ldac') || hay.includes('lhdc') || hay.includes('aptx')) return 'codecs';
  if (hay.includes('call') || hay.includes('mic') || hay.includes('wind')) return 'calls';
  if (hay.includes('gym') || hay.includes('workout') || hay.includes('sweat') || hay.includes('ip ')) return 'gym';
  if (hay.includes('gaming') || hay.includes('latency') || hay.includes('bgmi')) return 'gaming';
  if (hay.includes('battery') || hay.includes('charging')) return 'battery';
  if (hay.includes('multipoint') || hay.includes('smart')) return 'smart';
  if (hay.includes('mrp') || hay.includes('price') || hay.includes('budget') || hay.includes('₹')) return 'price';
  if (hay.includes('iphone') || hay.includes('android') || hay.includes('compat')) return 'compat';
  if (hay.includes('trend') || hay.includes('market') || hay.includes('shift')) return 'trends';
  if (hay.includes('care') || hay.includes('weather') || hay.includes('last 2')) return 'care';
  if (hay.includes('claim') || hay.includes('method') || hay.includes('score')) return 'method';
  return 'waves';
}

function topicArtwork(topicKey: string, primary = C.accent, secondary = C.amber): VNode {
  switch (topicKey) {
    case 'anc':
      return svg('0 0 220 220', 220, 220, [
        el('circle', { cx: 110, cy: 110, r: 86, stroke: primary, strokeWidth: 2, opacity: 0.2 }),
        el('circle', { cx: 110, cy: 110, r: 62, stroke: primary, strokeWidth: 2.5, strokeDasharray: '6 8', opacity: 0.45 }),
        el('path', {
          d: 'M24 110C42 54 68 54 86 110C104 166 130 166 148 110C166 54 184 54 196 110',
          stroke: secondary,
          strokeWidth: 7,
          strokeLinecap: 'round',
          opacity: 0.55,
        }),
        el('path', {
          d: 'M24 110C42 166 68 166 86 110C104 54 130 54 148 110C166 166 184 166 196 110',
          stroke: primary,
          strokeWidth: 7,
          strokeLinecap: 'round',
        }),
        el('line', { x1: 24, y1: 110, x2: 196, y2: 110, stroke: C.ink, strokeWidth: 2.5, strokeDasharray: '4 6', opacity: 0.4 }),
      ]);
    case 'codecs':
      return svg('0 0 220 220', 220, 220, [
        el('rect', { x: 26, y: 120, width: 20, height: 64, rx: 10, fill: primary, opacity: 0.35 }),
        el('rect', { x: 58, y: 74, width: 20, height: 110, rx: 10, fill: primary, opacity: 0.65 }),
        el('rect', { x: 90, y: 36, width: 20, height: 148, rx: 10, fill: primary }),
        el('rect', { x: 122, y: 88, width: 20, height: 96, rx: 10, fill: secondary }),
        el('rect', { x: 154, y: 54, width: 20, height: 130, rx: 10, fill: primary, opacity: 0.8 }),
        el('rect', { x: 186, y: 108, width: 16, height: 76, rx: 8, fill: primary, opacity: 0.35 }),
      ]);
    case 'calls':
      return svg('0 0 220 220', 220, 220, [
        el('rect', { x: 84, y: 40, width: 52, height: 90, rx: 26, fill: primary }),
        el('path', { d: 'M62 104C62 132 83 154 110 154C137 154 158 132 158 104', stroke: C.ink, strokeWidth: 7, strokeLinecap: 'round' }),
        el('line', { x1: 110, y1: 154, x2: 110, y2: 184, stroke: C.ink, strokeWidth: 7, strokeLinecap: 'round' }),
        el('line', { x1: 82, y1: 184, x2: 138, y2: 184, stroke: C.ink, strokeWidth: 7, strokeLinecap: 'round' }),
        el('path', { d: 'M46 66C36 80 36 100 46 114', stroke: secondary, strokeWidth: 6, strokeLinecap: 'round' }),
        el('path', { d: 'M174 66C184 80 184 100 174 114', stroke: secondary, strokeWidth: 6, strokeLinecap: 'round' }),
        el('path', { d: 'M192 52C208 74 208 106 192 128', stroke: primary, strokeWidth: 4, strokeLinecap: 'round', opacity: 0.45 }),
      ]);
    case 'gym':
      return svg('0 0 220 220', 220, 220, [
        el('path', {
          d: 'M110 28L178 56V110C178 152 148 180 110 196C72 180 42 152 42 110V56L110 28Z',
          fill: primary,
          opacity: 0.16,
          stroke: primary,
          strokeWidth: 7,
          strokeLinejoin: 'round',
        }),
        el('path', {
          d: 'M110 72C110 72 80 108 80 130C80 146.5 93.5 160 110 160C126.5 160 140 146.5 140 130C140 108 110 72 110 72Z',
          fill: primary,
        }),
        el('circle', { cx: 100, cy: 132, r: 5, fill: '#ffffff', opacity: 0.65 }),
      ]);
    case 'gaming':
      return svg('0 0 220 220', 220, 220, [
        el('circle', { cx: 110, cy: 114, r: 74, stroke: primary, strokeWidth: 6, opacity: 0.25 }),
        el('circle', { cx: 110, cy: 114, r: 54, stroke: primary, strokeWidth: 3, strokeDasharray: '8 8', opacity: 0.55 }),
        el('path', { d: 'M118 44L72 120H112L102 180L150 102H110L118 44Z', fill: secondary, stroke: C.ink, strokeWidth: 3, strokeLinejoin: 'round' }),
      ]);
    case 'battery':
      return svg('0 0 220 220', 220, 220, [
        el('rect', { x: 26, y: 62, width: 150, height: 96, rx: 18, stroke: C.ink, strokeWidth: 7, fill: '#ffffff' }),
        el('rect', { x: 182, y: 92, width: 16, height: 36, rx: 6, fill: C.ink }),
        el('rect', { x: 42, y: 78, width: 34, height: 64, rx: 8, fill: primary }),
        el('rect', { x: 84, y: 78, width: 34, height: 64, rx: 8, fill: primary, opacity: 0.72 }),
        el('rect', { x: 126, y: 78, width: 34, height: 64, rx: 8, fill: secondary, opacity: 0.85 }),
      ]);
    case 'smart':
      return svg('0 0 220 220', 220, 220, [
        el('rect', { x: 24, y: 54, width: 96, height: 68, rx: 12, stroke: primary, strokeWidth: 6, fill: primary, opacity: 0.14 }),
        el('line', { x1: 14, y1: 132, x2: 130, y2: 132, stroke: primary, strokeWidth: 7, strokeLinecap: 'round' }),
        el('rect', { x: 138, y: 82, width: 58, height: 98, rx: 14, stroke: secondary, strokeWidth: 6, fill: '#ffffff' }),
        el('circle', { cx: 167, cy: 162, r: 4, fill: secondary }),
        el('path', { d: 'M126 60C144 46 168 48 182 66', stroke: primary, strokeWidth: 5, strokeLinecap: 'round', strokeDasharray: '5 7' }),
      ]);
    case 'price':
      return svg('0 0 220 220', 220, 220, [
        el('rect', { x: 30, y: 132, width: 32, height: 54, rx: 8, fill: primary, opacity: 0.4 }),
        el('rect', { x: 74, y: 100, width: 32, height: 86, rx: 8, fill: primary, opacity: 0.7 }),
        el('rect', { x: 118, y: 66, width: 32, height: 120, rx: 8, fill: primary }),
        el('rect', { x: 162, y: 38, width: 32, height: 148, rx: 8, fill: secondary }),
        el('path', { d: 'M34 114L88 80L132 54L184 26', stroke: C.ink, strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round', opacity: 0.55 }),
      ]);
    case 'compat':
      return svg('0 0 220 220', 220, 220, [
        el('rect', { x: 34, y: 38, width: 76, height: 138, rx: 18, stroke: C.ink, strokeWidth: 6, fill: '#ffffff' }),
        el('rect', { x: 114, y: 52, width: 76, height: 138, rx: 18, stroke: primary, strokeWidth: 6, fill: C.bgTint }),
        el('circle', { cx: 72, cy: 152, r: 5, fill: C.ink }),
        el('circle', { cx: 152, cy: 166, r: 5, fill: primary }),
        el('path', { d: 'M92 98H132', stroke: secondary, strokeWidth: 6, strokeLinecap: 'round' }),
        el('path', { d: 'M122 86L134 98L122 110', stroke: secondary, strokeWidth: 6, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      ]);
    case 'trends':
      return svg('0 0 220 220', 220, 220, [
        el('path', { d: 'M28 176H192', stroke: C.borderStrong, strokeWidth: 4, strokeLinecap: 'round' }),
        el('path', { d: 'M34 150L78 122L120 132L184 52', stroke: primary, strokeWidth: 8, strokeLinecap: 'round', strokeLinejoin: 'round' }),
        el('circle', { cx: 34, cy: 150, r: 9, fill: primary }),
        el('circle', { cx: 78, cy: 122, r: 9, fill: primary }),
        el('circle', { cx: 120, cy: 132, r: 9, fill: secondary }),
        el('circle', { cx: 184, cy: 52, r: 11, fill: secondary }),
      ]);
    case 'care':
      return svg('0 0 220 220', 220, 220, [
        el('circle', { cx: 110, cy: 110, r: 78, stroke: primary, strokeWidth: 4, opacity: 0.22 }),
        el('path', {
          d: 'M110 38L168 62V112C168 148 142 174 110 188C78 174 52 148 52 112V62L110 38Z',
          fill: primary,
          opacity: 0.16,
          stroke: primary,
          strokeWidth: 6,
        }),
        el('path', { d: 'M82 112L102 132L142 90', stroke: primary, strokeWidth: 9, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      ]);
    case 'method':
      return svg('0 0 220 220', 220, 220, [
        el('rect', { x: 42, y: 36, width: 118, height: 148, rx: 16, fill: '#ffffff', stroke: C.ink, strokeWidth: 5 }),
        el('line', { x1: 64, y1: 72, x2: 136, y2: 72, stroke: primary, strokeWidth: 8, strokeLinecap: 'round' }),
        el('line', { x1: 64, y1: 104, x2: 120, y2: 104, stroke: C.borderStrong, strokeWidth: 7, strokeLinecap: 'round' }),
        el('line', { x1: 64, y1: 136, x2: 108, y2: 136, stroke: C.borderStrong, strokeWidth: 7, strokeLinecap: 'round' }),
        el('circle', { cx: 158, cy: 150, r: 34, fill: primary }),
        el('path', { d: 'M144 150L154 160L174 138', stroke: '#ffffff', strokeWidth: 7, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      ]);
    default:
      return svg('0 0 220 220', 220, 220, [
        el('circle', { cx: 110, cy: 110, r: 88, stroke: primary, strokeWidth: 2, opacity: 0.2 }),
        el('circle', { cx: 110, cy: 110, r: 64, stroke: primary, strokeWidth: 4, opacity: 0.4 }),
        el('circle', { cx: 110, cy: 110, r: 40, stroke: secondary, strokeWidth: 5, opacity: 0.7 }),
        el('circle', { cx: 110, cy: 110, r: 16, fill: primary }),
      ]);
  }
}

function earbudIllustrationSvg(formStyle: EarbudFormStyle, accentHex: string, caseHex: string, size = 260, darkBg = false): VNode {
  const waveColor = darkBg ? C.darkAccent : accentHex;
  const strokeMain = darkBg ? '#3f4a53' : '#14171a';
  const tipColor = darkBg ? '#2c353d' : '#d6d2cb';
  const buds: VNode[] = [];

  // Subtle concentric rings
  buds.push(el('circle', { cx: 120, cy: 112, r: 96, stroke: waveColor, strokeWidth: 2, strokeDasharray: '6 8', opacity: darkBg ? 0.26 : 0.22 }));
  buds.push(el('circle', { cx: 120, cy: 112, r: 72, stroke: waveColor, strokeWidth: 1.8, opacity: darkBg ? 0.2 : 0.16 }));

  // Charging case behind right
  buds.push(el('rect', { x: 118, y: 122, width: 88, height: 64, rx: 24, fill: caseHex, stroke: strokeMain, strokeWidth: 2.5, opacity: 0.96 }));
  buds.push(el('line', { x1: 124, y1: 148, x2: 200, y2: 148, stroke: '#ffffff', strokeWidth: 2, opacity: 0.2 }));
  buds.push(el('circle', { cx: 162, cy: 164, r: 3.5, fill: '#2dd4bf' }));

  if (formStyle === 'stemless') {
    buds.push(el('ellipse', { cx: 74, cy: 102, rx: 30, ry: 26, fill: accentHex, stroke: strokeMain, strokeWidth: 2.5 }));
    buds.push(el('ellipse', { cx: 52, cy: 102, rx: 10, ry: 12, fill: tipColor, stroke: strokeMain, strokeWidth: 1.8 }));
    buds.push(el('circle', { cx: 76, cy: 100, r: 11, fill: '#ffffff', opacity: 0.18 }));
  } else if (formStyle === 'open-fit') {
    buds.push(el('ellipse', { cx: 66, cy: 84, rx: 24, ry: 20, fill: accentHex, stroke: strokeMain, strokeWidth: 2.5 }));
    buds.push(el('rect', { x: 64, y: 98, width: 16, height: 56, rx: 8, fill: accentHex, stroke: strokeMain, strokeWidth: 2.5 }));
    buds.push(el('circle', { cx: 54, cy: 84, r: 7, fill: '#0f1214', opacity: 0.28 }));
  } else if (formStyle === 'blade') {
    buds.push(el('ellipse', { cx: 66, cy: 86, rx: 25, ry: 22, fill: accentHex, stroke: strokeMain, strokeWidth: 2.5 }));
    buds.push(el('ellipse', { cx: 46, cy: 86, rx: 9, ry: 11, fill: tipColor, stroke: strokeMain, strokeWidth: 1.8 }));
    buds.push(el('polygon', { points: '66,102 82,102 78,162 66,162', fill: accentHex, stroke: strokeMain, strokeWidth: 2.5, strokeLinejoin: 'round' }));
    buds.push(el('line', { x1: 72, y1: 110, x2: 72, y2: 152, stroke: '#ffffff', strokeWidth: 2.4, opacity: 0.45 }));
  } else {
    // Classic stem
    buds.push(el('ellipse', { cx: 66, cy: 88, rx: 26, ry: 22, fill: accentHex, stroke: strokeMain, strokeWidth: 2.5 }));
    buds.push(el('ellipse', { cx: 44, cy: 88, rx: 10, ry: 12, fill: tipColor, stroke: strokeMain, strokeWidth: 1.8 }));
    buds.push(el('rect', { x: 62, y: 100, width: 17, height: 60, rx: 8.5, fill: accentHex, stroke: strokeMain, strokeWidth: 2.5 }));
    buds.push(el('circle', { cx: 70.5, cy: 149, r: 2.8, fill: '#ffffff', opacity: 0.55 }));
  }

  return svg('0 0 240 220', size, Math.round((size * 220) / 240), buds);
}

function getEarbudKeySpecs(product: EarbudProduct): string[] {
  const specs: string[] = [];
  if (product.specs.anc.supported) {
    specs.push(product.specs.anc.claimedDb ? `${product.specs.anc.claimedDb} dB ANC*` : 'Active ANC');
  } else {
    specs.push('No ANC');
  }
  if (product.specs.battery.totalAncOffHours) {
    specs.push(`${product.specs.battery.totalAncOffHours}h* total`);
  } else if (product.specs.battery.totalAncOnHours) {
    specs.push(`${product.specs.battery.totalAncOnHours}h* ANC on`);
  } else if (product.specs.battery.budsAncOffHours) {
    specs.push(`${product.specs.battery.budsAncOffHours}h* buds`);
  } else {
    specs.push('Battery N/D');
  }

  if (product.specs.ipRating) {
    specs.push(product.specs.ipRating.split(' ')[0]);
  } else if (product.specs.mics.count) {
    specs.push(`${product.specs.mics.count} mics`);
  } else if (product.specs.codecs && product.specs.codecs.length > 0) {
    specs.push(product.specs.codecs[product.specs.codecs.length - 1].replace(/\s*\(.*?\)/g, ''));
  } else {
    specs.push(product.specs.bluetoothVersion ? `BT ${product.specs.bluetoothVersion}` : 'Spec sheet');
  }
  return specs.slice(0, 3);
}

async function renderPng(tree: VNode): Promise<Buffer> {
  const svgMarkup = await satori(tree as any, {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts: loadFonts(),
  });
  const resvg = new Resvg(svgMarkup, {
    fitTo: { mode: 'width', value: OG_WIDTH },
  });
  return resvg.render().asPng();
}

export async function generateBlogOgPng(title: string, category: string): Promise<Buffer> {
  const cleanTitle = sanitizeLabel(title);
  const cleanCat = sanitizeLabel(category || 'Blog').toUpperCase();
  const topic = pickTopicKey(cleanTitle, cleanCat);
  const isWarmTopic = topic === 'price' || topic === 'trends' || topic === 'gaming';
  const artBg = isWarmTopic ? C.amberSoft : C.bgTint;
  const artColor = isWarmTopic ? C.amber : C.accent;

  const tree = h(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      width: OG_WIDTH,
      height: OG_HEIGHT,
      backgroundColor: C.bg,
      padding: '48px 56px',
      borderLeft: `14px solid ${C.accent}`,
      fontFamily: FONT_BODY,
    },
    [
      // Header row
      h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }, [
        logoMark(false, 40),
        h(
          'div',
          {
            display: 'flex',
            backgroundColor: C.amberSoft,
            color: C.amberInk,
            borderRadius: 999,
            padding: '10px 22px',
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: '0.06em',
            border: `2px solid ${C.amber}`,
          },
          `BLOG · ${cleanCat}`
        ),
      ]),
      // Body row
      h('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 40, width: '100%', flex: 1, padding: '20px 0' }, [
        h(
          'div',
          {
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            width: 720,
            gap: 18,
          },
          [
            h(
              'div',
              {
                display: 'flex',
                fontFamily: FONT_DISPLAY,
                fontWeight: 800,
                fontSize: titleFontSize(cleanTitle, 54, 34),
                lineHeight: 1.14,
                letterSpacing: '-0.03em',
                color: C.ink,
              },
              cleanTitle
            ),
            h(
              'div',
              {
                display: 'flex',
                fontSize: 21,
                fontWeight: 500,
                color: C.inkMuted,
              },
              'Practical notes for gadget buyers in India'
            ),
          ]
        ),
        h(
          'div',
          {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 280,
            height: 280,
            borderRadius: 28,
            backgroundColor: artBg,
            border: `2px solid ${C.border}`,
          },
          [topicArtwork(topic, artColor, topic === 'price' ? C.accent : C.amber)]
        ),
      ]),
      // Footer row
      h(
        'div',
        {
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          borderTop: `2px solid ${C.border}`,
          paddingTop: 20,
          fontSize: 20,
          color: C.inkSubtle,
          fontWeight: 600,
        },
        [
          h('div', { display: 'flex', gap: 10, alignItems: 'center' }, [
            h(
              'div',
              {
                display: 'flex',
                width: 34,
                height: 34,
                borderRadius: 999,
                backgroundColor: C.accent,
                color: '#ffffff',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_DISPLAY,
                fontWeight: 800,
                fontSize: 18,
              },
              'N'
            ),
            h('span', { color: C.ink }, 'By Nikshey'),
          ]),
          h('span', { color: C.accent, fontWeight: 700 }, 'nikspec.com'),
        ]
      ),
    ]
  );

  return renderPng(tree);
}

export async function generateGuideOgPng(title: string, category: string): Promise<Buffer> {
  const cleanTitle = sanitizeLabel(title);
  const cleanCat = sanitizeLabel(category || 'Guide').toUpperCase();
  const topic = pickTopicKey(cleanTitle, cleanCat);

  const tree = h(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      width: OG_WIDTH,
      height: OG_HEIGHT,
      backgroundColor: C.bgTint,
      padding: '48px 56px',
      borderTop: `12px solid ${C.accent}`,
      backgroundImage: 'linear-gradient(to right, rgba(15, 118, 110, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 118, 110, 0.06) 1px, transparent 1px)',
      backgroundSize: '40px 40px',
      fontFamily: FONT_BODY,
    },
    [
      // Header
      h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }, [
        logoMark(false, 40),
        h(
          'div',
          {
            display: 'flex',
            backgroundColor: C.accent,
            color: '#ffffff',
            borderRadius: 999,
            padding: '10px 22px',
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: '0.06em',
          },
          `GUIDE · ${cleanCat}`
        ),
      ]),
      // Content
      h('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 36, width: '100%', flex: 1, padding: '18px 0' }, [
        h('div', { display: 'flex', flexDirection: 'column', justifyContent: 'center', width: 710, gap: 18 }, [
          h(
            'div',
            {
              display: 'flex',
              fontFamily: FONT_DISPLAY,
              fontWeight: 800,
              fontSize: titleFontSize(cleanTitle, 52, 34),
              lineHeight: 1.15,
              letterSpacing: '-0.03em',
              color: C.ink,
            },
            cleanTitle
          ),
          h('div', { display: 'flex', alignItems: 'center', gap: 10 }, [
            h('div', { display: 'flex', width: 34, height: 4, borderRadius: 2, backgroundColor: C.accent }),
            h('span', { fontSize: 20, fontWeight: 600, color: C.accentSoftInk }, 'Plain-language buying guide'),
          ]),
        ]),
        h(
          'div',
          {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 290,
            height: 290,
            borderRadius: 32,
            backgroundColor: C.bgElev,
            border: `2px solid ${C.borderStrong}`,
          },
          [topicArtwork(topic, C.accent, C.amber)]
        ),
      ]),
      // Footer
      h(
        'div',
        {
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          borderTop: `2px solid rgba(15, 118, 110, 0.2)`,
          paddingTop: 20,
          fontSize: 20,
          fontWeight: 600,
        },
        [
          h('span', { color: C.inkMuted }, 'By Nikshey · No fake ratings or guesswork'),
          h('span', { color: C.accent, fontWeight: 700 }, 'nikspec.com/guides'),
        ]
      ),
    ]
  );

  return renderPng(tree);
}

export async function generateEarbudOgPng(product: EarbudProduct): Promise<Buffer> {
  const keySpecs = getEarbudKeySpecs(product);
  const cleanModel = sanitizeLabel(product.model);
  const cleanBrand = sanitizeLabel(product.brand);

  const tree = h(
    'div',
    {
      display: 'flex',
      width: OG_WIDTH,
      height: OG_HEIGHT,
      backgroundColor: C.bgSoft,
      padding: 28,
      fontFamily: FONT_BODY,
    },
    [
      h(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          backgroundColor: C.bgElev,
          borderRadius: 28,
          border: `2px solid ${C.border}`,
          borderTop: `10px solid ${product.accentHex || C.accent}`,
          padding: '38px 46px',
        },
        [
          // Top row
          h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }, [
            logoMark(false, 36),
            h(
              'div',
              {
                display: 'flex',
                backgroundColor: C.bgTint,
                color: C.accentSoftInk,
                border: `2px solid ${C.accent}`,
                borderRadius: 999,
                padding: '8px 22px',
                fontFamily: FONT_DISPLAY,
                fontSize: 24,
                fontWeight: 800,
              },
              product.priceDisplay
            ),
          ]),
          // Main body
          h('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 28, flex: 1, padding: '16px 0' }, [
            h('div', { display: 'flex', flexDirection: 'column', width: 650, gap: 14 }, [
              h(
                'div',
                {
                  display: 'flex',
                  fontSize: 22,
                  fontWeight: 700,
                  color: C.accent,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                },
                cleanBrand
              ),
              h(
                'div',
                {
                  display: 'flex',
                  fontFamily: FONT_DISPLAY,
                  fontWeight: 800,
                  fontSize: shortModelFontSize(cleanModel),
                  lineHeight: 1.1,
                  letterSpacing: '-0.03em',
                  color: C.ink,
                },
                cleanModel
              ),
              // 3 key specs chips
              h(
                'div',
                {
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 12,
                  marginTop: 12,
                },
                keySpecs.map((spec) =>
                  h(
                    'div',
                    {
                      display: 'flex',
                      backgroundColor: C.bgSoft,
                      border: `2px solid ${C.borderStrong}`,
                      borderRadius: 14,
                      padding: '12px 20px',
                      fontSize: 22,
                      fontWeight: 700,
                      color: C.ink,
                    },
                    spec
                  )
                )
              ),
            ]),
            // Earbud illustration panel
            h(
              'div',
              {
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 340,
                height: 310,
                borderRadius: 28,
                backgroundColor: C.bg,
                border: `2px solid ${C.border}`,
              },
              [earbudIllustrationSvg(product.specs.formStyle, product.accentHex, product.caseHex, 290, false)]
            ),
          ]),
          // Footer
          h(
            'div',
            {
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: `2px solid ${C.border}`,
              paddingTop: 16,
              fontSize: 18,
              color: C.inkSubtle,
              fontWeight: 600,
            },
            [
              h('span', {}, `*Brand claims where marked. Specs checked ${product.dateChecked}.`),
              h('span', { color: C.accent, fontWeight: 700 }, 'nikspec.com'),
            ]
          ),
        ]
      ),
    ]
  );

  return renderPng(tree);
}

export async function generateComparisonOgPng(products: EarbudProduct[]): Promise<Buffer> {
  const count = products.length;
  const shown = products.slice(0, 4);

  const cards: VNode[] = [];
  shown.forEach((p, idx) => {
    if (idx > 0) {
      cards.push(
        h(
          'div',
          {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: count >= 3 ? 52 : 76,
            height: count >= 3 ? 52 : 76,
            borderRadius: 999,
            backgroundColor: C.darkAccent,
            color: '#07221f',
            fontFamily: FONT_DISPLAY,
            fontWeight: 800,
            fontSize: count >= 3 ? 22 : 30,
            flexShrink: 0,
            marginLeft: count >= 3 ? -8 : -16,
            marginRight: count >= 3 ? -8 : -16,
            zIndex: 2,
          },
          'vs'
        )
      );
    }

    const accentBar = idx % 2 === 0 ? C.darkAccent : C.darkAmber;
    cards.push(
      h(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          flex: 1,
          height: 350,
          backgroundColor: C.darkElev,
          border: `2px solid ${C.darkBorder}`,
          borderTop: `8px solid ${accentBar}`,
          borderRadius: 24,
          padding: count >= 3 ? '20px 16px' : '26px 28px',
        },
        [
          earbudIllustrationSvg(p.specs.formStyle, p.accentHex, p.caseHex, count >= 3 ? 120 : 155, true),
          h(
            'div',
            {
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              width: '100%',
              textAlign: 'center',
            },
            [
              h(
                'div',
                {
                  display: 'flex',
                  fontFamily: FONT_DISPLAY,
                  fontWeight: 800,
                  fontSize: vsNameFontSize(p.fullName, count),
                  lineHeight: 1.15,
                  letterSpacing: '-0.025em',
                  color: C.darkInk,
                  textAlign: 'center',
                  justifyContent: 'center',
                },
                sanitizeLabel(p.fullName)
              ),
              h(
                'div',
                {
                  display: 'flex',
                  backgroundColor: C.darkSoft,
                  border: `1.5px solid ${C.darkBorder}`,
                  borderRadius: 999,
                  padding: '6px 18px',
                  fontSize: count >= 3 ? 16 : 20,
                  fontWeight: 700,
                  color: accentBar,
                },
                p.priceDisplay
              ),
            ]
          ),
        ]
      )
    );
  });

  const tree = h(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      width: OG_WIDTH,
      height: OG_HEIGHT,
      backgroundColor: C.darkBg,
      backgroundImage:
        'radial-gradient(circle at 12% 18%, rgba(45, 212, 191, 0.16), transparent 40%), radial-gradient(circle at 88% 82%, rgba(245, 158, 11, 0.14), transparent 40%)',
      padding: '44px 54px',
      fontFamily: FONT_BODY,
    },
    [
      // Top row
      h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }, [
        logoMark(true, 40),
        h(
          'div',
          {
            display: 'flex',
            backgroundColor: '#123330',
            color: C.darkAccent,
            border: `2px solid ${C.darkAccent}`,
            borderRadius: 999,
            padding: '8px 22px',
            fontSize: 17,
            fontWeight: 700,
            letterSpacing: '0.08em',
          },
          'HEAD-TO-HEAD'
        ),
      ]),
      // Cards row
      h('div', { display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', gap: 0 }, cards),
      // Footer
      h(
        'div',
        {
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          borderTop: `2px solid ${C.darkBorder}`,
          paddingTop: 18,
          fontSize: 19,
          color: C.darkMuted,
          fontWeight: 600,
        },
        [
          h('span', {}, 'Side-by-side specs & plain-language verdict'),
          h('span', { color: C.darkAccent, fontWeight: 700 }, 'nikspec.com/comparisons'),
        ]
      ),
    ]
  );

  return renderPng(tree);
}

export async function generateDefaultOgPng(): Promise<Buffer> {
  const tree = h(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      width: OG_WIDTH,
      height: OG_HEIGHT,
      backgroundColor: C.bg,
      backgroundImage: 'radial-gradient(circle at 86% 42%, rgba(15, 118, 110, 0.14), transparent 36%)',
      padding: '56px 64px',
      borderBottom: `14px solid ${C.accent}`,
      fontFamily: FONT_BODY,
    },
    [
      logoMark(false, 48),
      h('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 40 }, [
        h('div', { display: 'flex', flexDirection: 'column', width: 700, gap: 18 }, [
          h(
            'div',
            {
              display: 'flex',
              fontFamily: FONT_DISPLAY,
              fontWeight: 800,
              fontSize: 58,
              lineHeight: 1.1,
              letterSpacing: '-0.035em',
              color: C.ink,
            },
            'Pick the right earbuds without the guesswork.'
          ),
          h('div', { display: 'flex', fontSize: 24, color: C.inkMuted, fontWeight: 500 }, 'Clear INR comparisons, brand-claim labels, and instant verdicts.'),
        ]),
        topicArtwork('waves', C.accent, C.amber),
      ]),
      h('div', { display: 'flex', justifyContent: 'space-between', fontSize: 20, fontWeight: 600, color: C.inkSubtle }, [
        h('span', {}, 'Built for buyers in India'),
        h('span', { color: C.accent, fontWeight: 700 }, 'nikspec.com'),
      ]),
    ]
  );

  return renderPng(tree);
}
