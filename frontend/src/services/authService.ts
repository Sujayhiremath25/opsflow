import api from "./api";

import type {
  LoginData,
  RegisterData,
  TokenResponse,
  User,
} from "../types/auth";

export const loginUser = async (data: LoginData) => {
  const response = await api.post<TokenResponse>(
    "/auth/login/",
    data
  );

  localStorage.setItem("access_token", response.data.access);
  localStorage.setItem("refresh_token", response.data.refresh);

  return response.data;
};

export const registerUser = async (data: RegisterData) => {
  const response = await api.post("/auth/register/", data);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get<User>("/auth/me/");
  return response.data;
};

export const logoutUser = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
};