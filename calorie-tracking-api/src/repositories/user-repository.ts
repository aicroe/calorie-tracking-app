import type { User } from '../domain/user.js';
import UserModel, {
  type UserDocument,
} from '../models/user-model.js';

export async function exists(userId: string): Promise<boolean> {
  const user = await UserModel.exists({ _id: userId });
  return !!user;
}

function mapDocumentToUser(doc: UserDocument): User {
  return {
    id: doc._id.toString(),
    username: doc.username,
    name: doc.name ?? null,
    lastName: doc.lastName ?? null,
    calorieLimit: doc.calorieLimit,
    role: doc.role,
  };
}

export async function getUsers(): Promise<User[]> {
  const users = await UserModel.find({ role: 'user' }).lean();

  return users.map(mapDocumentToUser);
}

export async function getUser(
  username: string,
): Promise<User | null> {
  const user = await UserModel.findOne({ username }).lean();

  if (!user) {
    return null;
  }

  return mapDocumentToUser(user);
}
