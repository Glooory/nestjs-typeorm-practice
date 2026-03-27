import { ExecutionContext, Injectable } from "@nestjs/common";
import { instanceToPlain } from "class-transformer";
import { map } from "rxjs";
import {
  CallHandler,
  NestInterceptor,
} from "./../node_modules/@nestjs/common/interfaces/features/nest-interceptor.interface.d";

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler<any>) {
    return next.handle().pipe(map((data) => instanceToPlain(data)));
  }
}
