import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from '../metadata/dto/login.dto';
import { TokenBlacklistService } from '../strategy/token-blacklist.service';
import * as staffs from '../shape/data/staffs.json';

@Injectable()
export class AuthService {
  private readonly staffList = staffs as Array<{
    id: number;
    name: string;
    email: string;
    role: string;
    password: string;
  }>;

  constructor(
    private readonly jwtService: JwtService,
    private readonly tokenBlacklistService: TokenBlacklistService,
  ) {}

  async login(loginDto: LoginDto) {
    const staff = this.staffList.find(
      (s) => s.email === loginDto.email && s.password === loginDto.password,
    );

    if (!staff) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const payload = {
      sub: staff.id,
      name: staff.name,
      email: staff.email,
      role: staff.role,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      success: true,
      message: 'Login successful.',
      accessToken,
      staff: {
        id: staff.id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
      },
    };
  }

  logout(token: string) {
    this.tokenBlacklistService.add(token);

    return {
      success: true,
      message: 'Logout successful. Your session has been cleared.',
    };
  }
}