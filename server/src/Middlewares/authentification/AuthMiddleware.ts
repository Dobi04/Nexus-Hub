import { Request, Response, NextFunction, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { getJwtSecret } from "../../Config/JwtConfig";
import { RepositoryError } from "../../Domain/enums/RepositoryError";
import { IUserRepository } from "../../Domain/repositories/users/IUserRepository";
import { JwtPayload } from "../../Domain/types/JwtPayload";

declare global {
  namespace Express {
    interface Request { user?: JwtPayload; }
  }
}

function readUserId(token: string): number | null {
  const secret = getJwtSecret();
  try {
    const decoded = jwt.verify(token, secret, { algorithms: ["HS256"] }) as Partial<JwtPayload>;
    return Number.isInteger(decoded.id) ? decoded.id! : null;
  } catch {
    return null;
  }
}

/**
 * Sets req.user from the token. The role and the active flag come from the database,
 * so deactivation and role changes apply to tokens that were issued earlier.
 */
export const loadCurrentUser = (userRepo: IUserRepository): RequestHandler =>
  async (req, res, next) => {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) { next(); return; }

    const userId = readUserId(header.slice(7));
    if (userId === null) { next(); return; }

    const found = await userRepo.findAuthInfo(userId);
    if (found.isErr && found.getError() !== RepositoryError.NOT_FOUND) {
      res.status(503).json({ success: false, message: "Could not verify the user right now" });
      return;
    }

    if (found.isOk && found.getValue().isActive) {
      const { id, username, role } = found.getValue();
      req.user = { id, username, role };
    }
    next();
  };

export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.headers.authorization?.startsWith("Bearer ")) { res.status(401).json({ success: false, message: "Missing token" }); return; }
  if (!req.user) { res.status(401).json({ success: false, message: "Invalid token" }); return; }
  next();
};
