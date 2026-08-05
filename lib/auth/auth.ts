import { z } from "zod";

import { AuthResponse, User } from "@/types/api";

import { api } from "../axios";
import { galiocasNetworkStore, setGaliocasNetworkSession } from "../galiocas-network-store";
import { zodPassword } from "../zod";
import { configureAuth } from "./react-query-auth";

// api call definitions for auth (types, schemas, requests):
// these are not part of features as this is a module shared across features

/* ======================================== AXIOS */
/* ======================================== AUTH USER */
const getUser = async (): Promise<User> => {
  const response = await api.get("/auth/me");
  galiocasNetworkStore.dispatch(
    setGaliocasNetworkSession({
      token: galiocasNetworkStore.getState().session.token,
      organisationId: response.data.user.organisationId,
    }),
  );

  return response.data.user;
};

/* ======================================== LOGOUT */
const logout = (): Promise<void> => {
  return api.post("/auth/logout");
};

/* ======================================== LOGIN */
export const loginInputSchema = z.object({
  email: z.string().min(1, "Email is required").email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginInputSchema>;
const loginWithEmailAndPassword = (data: LoginInput) => {
  return api.post("/auth/login", { identity: data.email, password: data.password });
};

/* ======================================== REGISTER */
export const registerInputSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    email: z.string().min(1, "Email is required").email("Please enter a valid email address."),
    password: zodPassword(),
    password_confirmation: z.string().min(1, "Password confirmation is required"),
    organisation_name: z.string().min(2, "Organisation name is required"),
    registration_number: z.string().optional(),
    gst_number: z.string().optional(),
  })
  .refine((data) => data.password === data.password_confirmation, {
    path: ["password_confirmation"],
    message: "Passwords do not match",
  });

export type RegisterInput = z.infer<typeof registerInputSchema>;

const registerWithEmailAndPassword = (data: RegisterInput) => {
  return api.post("/auth/register", {
    name: data.name,
    email: data.email,
    password: data.password,
    role: "enterprise_owner_admin",
    organisationName: data.organisation_name,
    registrationNumber: data.registration_number || undefined,
    gstNumber: data.gst_number || undefined,
    termsAccepted: true,
  });
};

/* ======================================== REACT-QUERY-AUTH */
const authConfig = {
  userFn: getUser,
  loginFn: async (data: LoginInput): Promise<AuthResponse> => {
    const response = await loginWithEmailAndPassword(data);
    return response.data;
  },
  registerFn: async (data: RegisterInput): Promise<AuthResponse> => {
    const response = await registerWithEmailAndPassword(data);
    return response.data;
  },
  logoutFn: logout,
};

export const { useUser, useLogin, useLogout, useRegister } = configureAuth(authConfig);
