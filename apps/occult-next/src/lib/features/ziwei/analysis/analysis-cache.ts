/** In-memory, per-generated-chart cache. Rejected and stale work is never reused. */
export class AnalysisCache<T> {
  private generation = 0;
  private annual: Promise<T> | null = null;

  reset(): void {
    this.generation++;
    this.annual = null;
  }

  getAnnual(calculate: () => Promise<T>): Promise<T> {
    if (this.annual) return this.annual;
    const generation = this.generation;
    const promise = Promise.resolve().then(calculate).then(result => {
      if (generation !== this.generation) throw new Error('stale chart analysis');
      return result;
    });
    this.annual = promise;
    void promise.catch(() => { if (this.annual === promise) this.annual = null; });
    return promise;
  }
}
