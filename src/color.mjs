const HEX6 = /^#[0-9A-Fa-f]{6}$/;
const HEX = /^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$/;

/** True for "#RRGGBB" or "#RRGGBBAA". */
export const isHex = (v) => typeof v === "string" && HEX.test(v);

/** Append a two-digit hex alpha to an opaque "#RRGGBB" colour. */
export function withAlpha(hex, alpha) {
  if (!HEX6.test(hex)) throw new Error(`withAlpha: expected #RRGGBB, got ${hex}`);
  if (!/^[0-9A-Fa-f]{2}$/.test(alpha)) throw new Error(`withAlpha: expected two hex digits, got ${alpha}`);
  return hex + alpha;
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio between two opaque colours. */
export function contrast(fg, bg) {
  const [a, b] = [luminance(fg), luminance(bg)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
