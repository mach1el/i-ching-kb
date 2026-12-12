/** Return a render only after two consecutive results agree; otherwise fail closed. */
export async function settleRender<T>(
  render: () => Promise<T>,
  matches: (left: T, right: T) => boolean,
  maxComparisons = 5
): Promise<T> {
  let previous = await render();
  for (let attempt = 0; attempt < maxComparisons; attempt++) {
    const current = await render();
    if (matches(previous, current)) return current;
    previous = current;
  }
  throw new Error('export did not settle');
}
