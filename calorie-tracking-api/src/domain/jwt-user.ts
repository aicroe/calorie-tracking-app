export interface JwtUser {
  /**
   * JWT subject claim. User ID.
   */
  sub: string;
  username: string;
  role: 'user' | 'admin';
}
