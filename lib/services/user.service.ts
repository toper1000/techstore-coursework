import bcrypt from 'bcryptjs';
import type { User } from '@/app/generated/prisma/client';
import type { SafeUser, ActionResult } from '@/lib/types';
import { UserRepository } from '@/lib/repositories/user.repository';
import { RegisterSchema } from '@/lib/validators/auth.validators';
import type { RegisterInput } from '@/lib/validators/auth.validators';

export class UserService {
  private readonly userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  private toSafeUser(user: User): SafeUser {
    const { password: _password, ...safeUser } = user;
    return safeUser;
  }

  async registerUser(input: RegisterInput): Promise<ActionResult<SafeUser>> {
    const parsed = RegisterSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0].message };
    }

    const existingUser = await this.userRepository.findByEmail(parsed.data.email);
    if (existingUser) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 12);

    const user = await this.userRepository.create({
      email: parsed.data.email,
      password: hashedPassword,
      name: parsed.data.name,
    });

    return { success: true, data: this.toSafeUser(user) };
  }

  async validateCredentials(
    email: string,
    password: string
  ): Promise<User | null> {
    const user = await this.userRepository.findByEmail(email);
    if (!user || !user.password) return null;

    const passwordMatches = await bcrypt.compare(password, user.password);
    return passwordMatches ? user : null;
  }

  async getUserById(id: string): Promise<SafeUser | null> {
    const user = await this.userRepository.findById(id);
    return user ? this.toSafeUser(user) : null;
  }

  async getAllUsers(): Promise<SafeUser[]> {
    const users = await this.userRepository.findAll();
    return users.map(this.toSafeUser);
  }
}
