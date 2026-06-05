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
    var message = error.message; 
    switch(code)
    {
      case RepositoryError.DUPLICATE_ENTRY:
        message = "Duplicate!";
        break;
      case RepositoryError.FK_CONSTRAINT:
        message = "Action not possible!";
        break;
      case RepositoryError.FK_NOT_FOUND:
        message = "Not found!";
        break;
    }
    return Result.err(code, message);
  }

  return Result.err(RepositoryError.DB_ERROR, "Database error");
}

export type ResultError = RepositoryError | ServiceError;