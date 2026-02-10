import { Body, Controller, Post, UsePipes } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { ZodValidationPipe } from 'nestjs-zod';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // POST http://localhost:3000/auth/register
  @Post('register')
  @UsePipes(ZodValidationPipe)
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  // POST http://localhost:3000/auth/login
  @Post('login')
  @UsePipes(ZodValidationPipe)
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
}
