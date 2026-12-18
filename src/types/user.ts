export type UserRoleName = "owner" | "admin" | "team_member";

export type UserRole = {
  id: number | string;
  name: UserRoleName;
};

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  createdAt?: string;
};

export type SignInCredentials = {
  email: string;
  password: string;
};
