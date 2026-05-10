export type UserDto = {
  id: number;
  username: string;
  email: string;
  role: string;
  isActive: number;

  userId: number;
  teamId: number;
  joinedAt: Date;
};
