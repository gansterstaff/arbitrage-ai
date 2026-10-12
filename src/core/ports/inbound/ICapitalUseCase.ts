export interface ICapitalUseCase {
  get(): number;
  set(amount: number): number;
  adjust(delta: number): number;
  subscribe(cb: () => void): () => void;
}
