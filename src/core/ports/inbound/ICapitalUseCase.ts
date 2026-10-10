export interface ICapitalUseCase {
  get(): number;
  set(amount: number): number;
}
