/**
 * PNG rendering for the dedicated export chart.
 *
 * html-to-image copies every computed property (about 550, including all design
 * tokens) onto every node. The export tree is static `div`/`span` content, so only
 * the properties below can affect its pixels; copying just those renders the same
 * image several times faster. `tests/e2e/export.pw.ts` compares the two
 * pixel-for-pixel — extend this list if that comparison ever fails.
 */
const PAINTED_PROPERTIES = new RegExp(
  '^(display|position|box-sizing|width|height|(min|max)-(width|height)|top|right|bottom|left' +
    '|(margin|padding)-(top|right|bottom|left)|border-(top|right|bottom|left)-(width|style|color)' +
    '|border-(top|bottom)-(left|right)-radius' +
    '|grid-(template-(columns|rows|areas)|column-(start|end)|row-(start|end)|auto-(flow|columns|rows))' +
    '|flex-(direction|wrap|grow|shrink|basis)|(align|justify)-(items|content|self)|order|row-gap|column-gap' +
    '|color|background-(color|image)' +
    '|font-(family|size|style|weight|stretch|kerning|optical-sizing|feature-settings|variation-settings|variant-.*)' +
    '|letter-spacing|word-spacing|line-height' +
    '|text-(align|align-last|transform|indent|shadow|rendering|decoration-(line|style|color|thickness)|wrap-mode|wrap-style|overflow)' +
    '|white-space-collapse|word-break|overflow-wrap|overflow-(x|y)|vertical-align|opacity|visibility|box-shadow' +
    '|transform|transform-origin|z-index|direction|writing-mode|-webkit-font-smoothing)$'
);

export async function renderChartPng(element: HTMLElement): Promise<Blob> {
  await document.fonts.ready;
  const { toBlob } = await import('html-to-image');
  const properties = Array.from(getComputedStyle(document.documentElement)).filter((name) => PAINTED_PROPERTIES.test(name));
  const blob = await toBlob(element, {
    pixelRatio: 2,
    backgroundColor: getComputedStyle(element).backgroundColor,
    includeStyleProperties: properties
  });
  if (!blob || blob.size < 1000) throw new Error('empty export');
  return blob;
}
