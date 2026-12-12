import { describe, expect, it, vi } from 'vitest';
import { settleRender } from '../src/lib/export/settle-render';

describe('settleRender', () => {
  it('waits past an unstable first render and returns the stable result', async () => {
    const render = vi.fn().mockResolvedValueOnce('fallback').mockResolvedValueOnce('embedded').mockResolvedValueOnce('embedded');
    await expect(settleRender(render, (a, b) => a === b)).resolves.toBe('embedded');
    expect(render).toHaveBeenCalledTimes(3);
  });

  it('rejects instead of exporting a continuously changing image', async () => {
    let value = 0;
    const render = vi.fn(async () => value++);
    await expect(settleRender(render, (a, b) => a === b, 3)).rejects.toThrow('export did not settle');
    expect(render).toHaveBeenCalledTimes(4);
  });
});
