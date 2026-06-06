export interface User {
  id: string;
  username: string;
  name: string | null;
  lastName: string | null;
  calorieLimit: number;
  role: 'user' | 'admin';
}
