export type User = {
  id: number;
  username: string;
  email: string;
  role: "ADMIN" | "MANAGER" | "EMPLOYEE";
};

export type LoginData = {
  username: string;
  password: string;
};

export type RegisterData = {
  username: string;
  email: string;
  password: string;
};

export type TokenResponse = {
  access: string;
  refresh: string;
};