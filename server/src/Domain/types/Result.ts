export class Result<T, E = Error> {
  private constructor(
    private readonly value?: T,
    private readonly errorValue?: E,
  ) {}

  static ok<T>(value: T): Result<T, never> {
    return new Result<T, never>(value);
  }

  static err<E>(error: E): Result<never, E> {
    return new Result<never, E>(undefined, error);
  }

  get isOk(): boolean {
    return this.value !== undefined;
  }

  get isErr(): boolean {
    return this.errorValue !== undefined;
  }

  getValue(): T | undefined {
    return this.value;
  }

  getError(): E | undefined {
    return this.errorValue;
  }
}