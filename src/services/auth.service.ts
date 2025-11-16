import { UserModel } from '../models/user.model';
import { AuthUtil } from '../utils/auth';
import { User, UserRegistrationDto, UserLoginDto, AuthResponse } from '../types';

export class AuthService {
  /**
   * Register a new user
   */
  static async register(data: UserRegistrationDto): Promise<AuthResponse> {
    // Check if user already exists
    const existingUser = await UserModel.findByEmail(data.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await AuthUtil.hashPassword(data.password);

    // Create user
    const user = await UserModel.create({
      email: data.email,
      password: hashedPassword,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      role: 'donor', // Default role
      isVerified: false, // In production, send verification email
    });

    // Generate tokens
    const token = AuthUtil.generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = AuthUtil.generateRefreshToken({
      userId: user.id,
    });

    // Remove password from response
    const { password, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      token,
      refreshToken,
    };
  }

  /**
   * Login user
   */
  static async login(data: UserLoginDto): Promise<AuthResponse> {
    // Find user by email
    const user = await UserModel.findByEmail(data.email);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await AuthUtil.comparePassword(data.password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Generate tokens
    const token = AuthUtil.generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = AuthUtil.generateRefreshToken({
      userId: user.id,
    });

    // Remove password from response
    const { password, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      token,
      refreshToken,
    };
  }

  /**
   * Refresh access token
   */
  static async refreshToken(refreshToken: string): Promise<{ token: string }> {
    try {
      const decoded = AuthUtil.verifyToken(refreshToken);

      // Verify user still exists
      const user = await UserModel.findById(decoded.userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Generate new access token
      const token = AuthUtil.generateAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      });

      return { token };
    } catch (error: any) {
      throw new Error('Invalid refresh token');
    }
  }

  /**
   * Get current user profile
   */
  static async getCurrentUser(userId: string): Promise<Omit<User, 'password'>> {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  /**
   * Verify user email (mock implementation)
   */
  static async verifyEmail(userId: string, verificationCode: string): Promise<boolean> {
    // In production, validate the verification code
    // For mock, just set isVerified to true
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    await UserModel.update(userId, { isVerified: true });
    return true;
  }
}
