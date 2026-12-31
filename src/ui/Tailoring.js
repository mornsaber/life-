/**
 * The tailoring drawn over a uniform's cloth (ui/Uniform.js): a soft light from the figure's right
 * (the viewer's left), so the far side of the coat, the far sleeve and the inside leg fall in
 * shadow; and the pockets of a service-dress tunic.
 *
 *   shading({ skirt, female }) the shadow and highlight layer, drawn over the cloth (and its camouflage);
 *                              a woman's tunic shows its princess seams
 *   pockets(kind, { button })  'four'  the breast and skirt pockets of an army or air force tunic
 *                                       (flapped, each with its button), clear of the button row and of
 *                                       a naval reefer's double row
 *                              'lower' the skirt pockets only (a naval officer's reefer, a police tunic)
 *                              null    none (a sailor's jumper, battledress, a shirt, turnout gear)
 * Coordinates are the figure's 120×160 box.
 */
export function shading({ skirt = false, female = false } = {}) {
  // A woman's tunic is cut to the figure: the princess seams from the bust to the hip.
  const seams = female ? '<path d="M47.6 56 Q50.6 78 47.4 105 M72.4 56 Q69.4 78 72.6 105" fill="none" stroke="#000" stroke-opacity=".2" stroke-width=".5"/>' : '';
  const legs = skirt ? '<path d="M68 104 L76 104 L80 134 L70 134 Z" fill="#000" opacity=".1"/>' : '<rect x="69.6" y="104" width="5.4" height="48" fill="#000" opacity=".11"/><rect x="45" y="104" width="2.2" height="48" fill="#fff" opacity=".07"/><path d="M51.5 107 V150 M68.5 107 V150" stroke="#000" stroke-opacity=".12" stroke-width=".45"/>';
  return `<g data-shade="1" pointer-events="none"><path d="M67 43.2 Q75.6 43.8 80 46 L82 106 L71 106 Z" fill="#000" opacity=".09"/><path d="M40 46 Q43.6 44.4 47 43.6 L45 106 L38 106 Z" fill="#fff" opacity=".06"/><path d="M84.6 47 Q89.6 48.6 91 52.6 L91.4 93 L86.4 93 Z" fill="#000" opacity=".11"/><path d="M29 52.6 Q30.4 48.4 34.6 46.8 L32.8 93 L28.6 93 Z" fill="#fff" opacity=".08"/>${seams}${legs}</g>`;
}

const flap = (x, y, w, button) => `<path d="M${x} ${y} H${x + w} L${x + w - 0.6} ${y + 2.4} L${x + w / 2} ${y + 3.2} L${x + 0.6} ${y + 2.4} Z" fill="#000" fill-opacity=".1" stroke="#000" stroke-opacity=".32" stroke-width=".4" stroke-linejoin="round"/><circle cx="${x + w / 2}" cy="${y + 2.2}" r=".75" fill="${button}"/>`;
const pleat = (x, y, w, h) => `<path d="M${x} ${y} V${y + h} H${x + w} V${y}" fill="none" stroke="#000" stroke-opacity=".2" stroke-width=".35"/>`;

export function pockets(kind, { button = '#d4a017' } = {}) {
  if (!kind) return '';
  const lower = `${pleat(42.6, 81.4, 10.6, 6.2)}${pleat(66.8, 81.4, 10.6, 6.2)}${flap(42.2, 80.4, 11.4, button)}${flap(66.4, 80.4, 11.4, button)}`;
  if (kind === 'lower') return `<g data-pockets="lower">${lower}</g>`;
  return `<g data-pockets="four">${pleat(44, 67.4, 8.8, 7)}${pleat(67.2, 67.4, 8.8, 7)}${flap(43.6, 66.4, 9.6, button)}${flap(66.8, 66.4, 9.6, button)}${lower}</g>`;
}
