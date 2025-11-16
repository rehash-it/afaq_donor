import { v4 as uuidv4 } from 'uuid';
import { User } from '../types';

/**
 * Mock user database (in-memory storage)
 * In production, this would be replaced with actual database queries
 */
export class UserModel {
  private static users: User[] = [];

  /**
   * Create a new user
   */
  static async create(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    const user: User = {
      id: uuidv4(),
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.push(user);
    return user;
  }

  /**
   * Find user by ID
   */
  static async findById(id: string): Promise<User | undefined> {
    return this.users.find((user) => user.id === id);
  }

  /**
   * Find user by email
   */
  static async findByEmail(email: string): Promise<User | undefined> {
    return this.users.find((user) => user.email.toLowerCase() === email.toLowerCase());
  }

  /**
   * Update user
   */
  static async update(id: string, updates: Partial<User>): Promise<User | undefined> {
    const userIndex = this.users.findIndex((user) => user.id === id);
    if (userIndex === -1) {
      return undefined;
    }

    this.users[userIndex] = {
      ...this.users[userIndex],
      ...updates,
      updatedAt: new Date(),
    };

    return this.users[userIndex];
  }

  /**
   * Delete user
   */
  static async delete(id: string): Promise<boolean> {
    const initialLength = this.users.length;
    this.users = this.users.filter((user) => user.id !== id);
    return this.users.length < initialLength;
  }

  /**
   * Get all users (for admin purposes)
   */
  static async findAll(): Promise<User[]> {
    return this.users;
  }

  /**
   * Clear all users (for testing purposes)
   */
  static clear(): void {
    this.users = [];
  }
}
