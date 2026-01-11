import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() body: { username: string; password: string }) {
    console.log('LOGIN BODY:', body);
    const { username, password } = body;
    if (!this.authService.validateAdmin(username, password)) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.authService.login(username);
  }
}
