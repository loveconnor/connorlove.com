// Tiny, original vector covers. Keeping these in the demo bundle also makes
// the samples work when the user goes offline after the initial page load.
const artwork = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export const covers = {
  a: artwork(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 780" width="600" height="780">
  <rect width="600" height="780" fill="#fc592e"/>
  <g fill="#1c1a17" font-family="Helvetica, Arial, sans-serif">
    <text x="27" y="149" font-size="172" letter-spacing="-13" font-weight="bold">Form</text>
    <text x="548" y="65" font-size="28" text-anchor="end">01</text>
    <path fill-rule="evenodd" d="M300 190a260 260 0 1 0 0 520 260 260 0 1 0 0-520M300 253a85 197 0 1 0 0 394 85 197 0 1 0 0-394" transform="rotate(32 300 450)"/>
    <text x="40" y="748" font-size="18">A journal of visual culture</text>
    <text x="560" y="748" font-size="18" text-anchor="end">Spring 2027</text>
  </g>
</svg>`),
  b: artwork(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 780" width="600" height="780">
  <rect width="600" height="780" fill="#f6f1de"/>
  <g fill="#2248ba">
    <path d="M0 0h600v585H0z"/>
    <g fill="none" stroke="#f6f1de" stroke-width="15" transform="translate(300 292) rotate(-27)">
      <ellipse rx="274" ry="144"/>
      <ellipse rx="274" ry="144" transform="rotate(20)"/>
      <ellipse rx="274" ry="144" transform="rotate(40)"/>
      <ellipse rx="274" ry="144" transform="rotate(60)"/>
      <ellipse rx="274" ry="144" transform="rotate(80)"/>
      <ellipse rx="274" ry="144" transform="rotate(100)"/>
      <ellipse rx="274" ry="144" transform="rotate(120)"/>
      <ellipse rx="274" ry="144" transform="rotate(140)"/>
      <ellipse rx="274" ry="144" transform="rotate(160)"/>
    </g>
    <text x="30" y="745" font-family="Georgia, serif" font-size="177" letter-spacing="-12">Form</text>
    <g font-family="Helvetica, Arial, sans-serif" text-anchor="end" font-size="17">
      <text x="568" y="636">01</text><text x="568" y="717">A journal of visual culture</text>
      <text x="568" y="742">Spring 2027</text>
    </g>
  </g>
</svg>`),
};
