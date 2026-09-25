import type { NextFunction, Request, Response } from "express";
import { ApiError } from "@/utils/ApiError";
import type { UserRole } from "@/utils/jwt";

/** Must run after requireAuth. Restricts a route to one or more roles. */
export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) return next(ApiError.unauthorized());
    if (!allowedRoles.includes(req.auth.role)) {
      return next(ApiError.forbidden(`This action requires one of these roles: ${allowedRoles.join(", ")}`));
    }
    next();
  };
}
