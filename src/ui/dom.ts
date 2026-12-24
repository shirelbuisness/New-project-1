// Tiny helpers for building buttons and panels without a framework.
type Child = Node | string | null | false | undefined;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, props: { class?: string; onclick?: () => void; [attr: string]: unknown } = {}, ...children: Child[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === false || v === null) continue;
    if (k === 'onclick') node.addEventListener('click', v as () => void);
    else node.setAttribute(k === 'class' ? 'class' : k, v === true ? '' : String(v));
  }
  for (const c of children) if (c) node.append(c);
  return node;
}

const SVG = 'http://www.w3.org/2000/svg';
export function svg(paths: string, className = ''): SVGSVGElement {
  const s = document.createElementNS(SVG, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('aria-hidden', 'true');
  if (className) s.setAttribute('class', className);
  s.innerHTML = paths; // Only ever called with the fixed strings below.
  return s;
}

const line = 'fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
export const ICONS = {
  sound: `<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.5z" fill="#fff"/><path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" ${line}/>`,
  muted: `<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.5z" fill="#fff"/><path d="M16 9.500l5 5M21 9.500l-5 5" ${line}/>`,
  map: `<path d="M3.500 6.500l5.500-2 6 2.500 5.500-2v12.500l-5.500 2-6-2.500-5.500 2zM9 4.500V17M15 7v12.500" ${line}/>`,
  close: `<path d="M6 6l12 12M18 6L6 18" ${line}/>`,
  gear: `<circle cx="12" cy="12" r="3.200" ${line}/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100" ${line}/>`,
};

const STAR = 'M12 1.800l3.100 6.500 7.100.9-5.200 4.900 1.300 7L12 17.700l-6.300 3.400 1.300-7L1.800 9.200l7.100-.9z';
export const starIcon = (on: boolean, cls = ''): SVGSVGElement =>
  svg(`<path d="${STAR}" fill="${on ? '#ffd23f' : '#8a2a6b'}" stroke="#5c1650" stroke-width="1.300" stroke-linejoin="round"/>`, cls);
