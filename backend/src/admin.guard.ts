import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const authHeader = request.headers['authorization'];
    if (!authHeader) throw new UnauthorizedException('No token provided');
    const token = authHeader.replace('Bearer ', '');
    try {
      const payload = this.jwtService.verify(token, { secret: 'supersecretkey' });
      if (payload.role !== 'admin') throw new UnauthorizedException('Not admin');
      return true;
    } catch (e) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
