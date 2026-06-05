import { QueryError } from "mysql2";
import { RepositoryError } from "../enums/RepositoryError"; 
import { ServiceError } from "../enums/ServiseError";
import { Result } from "./Result";

export function mapRepositoryError(
  err: unknown
): Result<never,RepositoryError> {

  const error = err as QueryError;

  const code = error.code as RepositoryError;

  if (Object.values(RepositoryError).includes(code)) {
    return Result.err(code, error.message);
  }

  return Result.err(RepositoryError.DB_ERROR, "Database error");
}

export type ResultError = RepositoryError | ServiceError;