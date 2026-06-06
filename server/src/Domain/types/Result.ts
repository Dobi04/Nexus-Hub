import { ResultError } from "./ResultError";

export class Result<T, E = ResultError> {
  private constructor(
    private readonly value?: T,
    private readonly errorValue?: E,
    private readonly errorMessage?: string,
  ) {}

  static ok<T>(value: T): Result<T, never> {
    return new Result<T, never>(value);
  }

  static err<E>(error: E, message?: string): Result<never, E> {
    if(message) return new Result<never, E>(undefined, error, message);
    else return new Result<never, E>(undefined, error);
  }
/*
  static err<E>(error: E): Result<never, E> {
    return new Result<never, E>(undefined, error);
  }*/

  get isOk(): boolean {
    return this.value !== undefined;
  }

  get isErr(): boolean {
    return this.errorValue !== undefined;
  }

  getValue(): T {
    return this.value!;
  }

  getError(): E {
    return this.errorValue!;
  }

  getErrorMessage(): string {
    return this.errorMessage??"";
  }
}