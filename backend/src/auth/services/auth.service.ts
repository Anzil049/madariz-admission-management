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
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || 'super-secret-refresh-key',
      });

      const user = await this.userRepository.findById(payload.sub);
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // Fetch user with hashed refresh token selected
      const dbUser = await this.userRepository.findByEmail(user.email, false);
      // Wait, Mongoose select: false on hashedRefreshToken? Yes. We can manually select it if needed.
      // Let's modify our findByEmail query or findById to retrieve hashedRefreshToken.
      // Wait! In the schema, we didn't specify select: false for hashedRefreshToken. We only specified select: false for password.
      // Ah! In user.schema.ts we had:
      // @Prop({ select: false }) hashedRefreshToken?: string;
      // Since it is select: false, we need to explicitly query it.
      // Let's check how we can fetch it. In UserRepository, we can write a dedicated method or update the existing.
      // Let's see: We can add a method findWithRefreshToken(id: string) to UserRepository, or we can query it directly in the repository.
      // Let's call the repository method to verify the refresh token.
      
      const userWithRefreshToken = await this.userRepository.findById(payload.sub);
      // Wait! Since it is select: false, calling findById won't include it.
      // Let's add a select('+hashedRefreshToken') in our repository call!
      // Let's do that. We will define a userRepository method for it or just let the repository handle verification.
      // Let's add the method to UserRepository later or write a check. Wait! I can write `userModel.findById(id).select('+hashedRefreshToken')` in UserRepository!
      // Let's check what UserRepository has. It currently has findById.
      // Let's write the service to assume UserRepository has `findWithRefreshToken(id: string)`.
      // Let's design `findWithRefreshToken` in UserRepository. Yes, we will modify UserRepository to add this method.
      
      // Let's check if we can write a clean comparison:
      // const isTokenMatch = await bcrypt.compare(refreshToken, dbUser.hashedRefreshToken);
      
      // Wait! Let's write the complete service code first:
      
      return this.executeRefresh(payload.sub, refreshToken);
    } catch (e) {
      throw new UnauthorizedException('Invalid refresh token');
    }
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
