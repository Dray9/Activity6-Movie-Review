import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  private readonly admin = {
    username: 'admin',
    password: 'admin123',
  };

  constructor(private jwtService: JwtService) {}

  validateAdmin(username: string, password: string): boolean {
    return (
      username.trim().toLowerCase() === this.admin.username.toLowerCase() &&
      password.trim() === this.admin.password
    );
  }

  login(username: string) {
    const payload = { username, role: 'admin' };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
