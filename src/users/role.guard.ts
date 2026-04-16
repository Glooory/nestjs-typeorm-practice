import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Request } from "express";
import { Observable } from "rxjs";
import { ROLE_KEY } from "./user-role.decorator";
import { UserRole } from "./user-role.enum";
import { User } from "./user.entity";

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const user = request.user as unknown as User;

    const roleOfRequest = this.reflector.getAllAndOverride<
      UserRole | undefined
    >(ROLE_KEY, [context.getHandler(), context.getClass()]);

    if (
      !roleOfRequest ||
      roleOfRequest === UserRole.USER ||
      (roleOfRequest === UserRole.ADMIN && user?.role === UserRole.ADMIN)
    ) {
      return true;
    }

    return false;
  }
}
