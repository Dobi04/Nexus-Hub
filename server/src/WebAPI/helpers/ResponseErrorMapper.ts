import { Response } from "express";
import { ServiceError } from "../../Domain/enums/ServiseError"; 
import { RepositoryError } from "../../Domain/enums/RepositoryError";
import { ResultError } from "../../Domain/types/ResultError"; 

// maps Result error to its res status
export function mapError(
  error: ResultError
): number {

  switch (error) {
    case ServiceError.ACCESS_DENIED:
      return 403;
    case RepositoryError.FK_NOT_FOUND:
    case RepositoryError.NOT_FOUND:
      return 404;
    case RepositoryError.FK_CONSTRAINT:
    case RepositoryError.DUPLICATE_ENTRY:
    case RepositoryError.NOTHING_CHANGED:
      return 409;
    case RepositoryError.FAILOVER:
    case RepositoryError.DEADLOCK:
      return 503;
    case ServiceError.FAILED_CREATE:
    case ServiceError.FAILED_DELETE:
    case ServiceError.FAILED_UPDATE:
    case ServiceError.FAILED_GET:
    case RepositoryError.DB_ERROR:
    default:
      return 500;
  }
}