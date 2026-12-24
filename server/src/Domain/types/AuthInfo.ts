import { UserRole } from "../enums/UserRole";

export type AuthInfo = {
  id: number;
  username: string;
  role: UserRole;
  isActive: boolean;
};
