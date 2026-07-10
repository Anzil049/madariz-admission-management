import { ConflictException, Injectable, UnauthorizedException, OnModuleInit } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserRepository } from '../user.repository';
import { RegisterDto } from '../dtos/register.dto';
import { LoginDto } from '../dtos/login.dto';
import { UserDocument } from '../schemas/user.schema';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async onModuleInit() {
    const adminEmail = 'admin@madariz.com';
    const adminUser = await this.userRepository.findByEmail(adminEmail);
    if (!adminUser) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await this.userRepository.create({
        name: 'Admission Team',
        email: adminEmail,
        password: hashedPassword,
        role: 'admission_team',
      });
      console.log('--------------------------------------------------');
      console.log('Seeded default Admission Team account successfully!');
      console.log(`Email: ${adminEmail}`);
      console.log('Password: admin123');
      console.log('--------------------------------------------------');
    }
  }

  async register(registerDto: RegisterDto): Promise<UserDocument> {
    const existingUser = await this.userRepository.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    return this.userRepository.create({
      ...registerDto,
      password: hashedPassword,
    });
  }

  async login(loginDto: LoginDto): Promise<{ user: any; accessToken: string; refreshToken: string }> {
    const user = await this.userRepository.findByEmail(loginDto.email, true);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(user.id, user.role);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      ...tokens,
    };
  }

  async refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is missing');
    }

    let payload: any;
    try {
      payload = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || 'super-secret-refresh-key',
      });
    } catch (e) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.userRepository.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    return this.executeRefresh(payload.sub, refreshToken);
  }

  private async executeRefresh(userId: string, token: string) {
    // We will retrieve user with refresh token
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Wait! Let's retrieve user with +hashedRefreshToken
    const dbUser = await this.userRepository.findById(userId);
    // Since hashedRefreshToken is select: false, we need to get it:
    // Let's define a method in UserRepository:
    // async findRefreshToken(userId: string) { ... }
    
    // We will update UserRepository in a moment. Let's write the logic here:
    // Assume we have a method on Repository:
    const storedHashedToken = await this.getHashedRefreshToken(userId);
    if (!storedHashedToken) {
      throw new UnauthorizedException('Access denied');
    }

    const isTokenMatch = await bcrypt.compare(token, storedHashedToken);
    if (!isTokenMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(userId, user.role);
    await this.updateRefreshToken(userId, tokens.refreshToken);

    return tokens;
  }

  async logout(userId: string): Promise<void> {
    await this.userRepository.updateRefreshToken(userId, null);
  }

  private async generateTokens(userId: string, role: string) {
    const payload = { sub: userId, role };
    
    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_ACCESS_SECRET || 'super-secret-access-key',
      expiresIn: '15m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET || 'super-secret-refresh-key',
      expiresIn: '7d',
    });

    return { accessToken, refreshToken };
  }

  private async updateRefreshToken(userId: string, refreshToken: string) {
    const hashed = await bcrypt.hash(refreshToken, 10);
    await this.userRepository.updateRefreshToken(userId, hashed);
  }

  private async getHashedRefreshToken(userId: string): Promise<string | undefined> {
    // In our repository we will query the user model and select hashedRefreshToken
    // For now we will return it via a custom query in the repository. We can write a custom method or retrieve it directly.
    return this.userRepository.findHashedRefreshToken(userId);
  }
}
