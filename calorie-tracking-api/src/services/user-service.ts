import { NotFoundError } from '../domain/api-error.js';
import type { User } from '../domain/user.js';
import * as userRepository from '../repositories/user-repository.js';

export async function getUsers(): Promise<User[]> {
  return await userRepository.getUsers();
}

export async function getUser(username: string): Promise<User> {
  const user = await userRepository.getUser(username);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  return user;
}

export async function validateExists(userId: string): Promise<void> {
  const exists = await userRepository.exists(userId);

  if (!exists) {
    throw new NotFoundError('User not found');
  }
}
