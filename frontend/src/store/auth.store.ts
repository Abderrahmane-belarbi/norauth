import { create } from "zustand";
import type { AuthStore } from "../types";

const API_URL = import.meta.env.VITE_API_URL;
let startupSession: Promise<void> | undefined;

export function initializeSession(): Promise<void> {
  startupSession ??= useAuth
    .getState()
    .getUserProfile()
    .then(
      () => {},
      () => {
        // getUserProfile has already updated the session status.
      },
    );
  return startupSession;
}

export const useAuth = create<AuthStore>((set, get) => ({
  session: { status: "authenticating", user: null },
  register: async (name: string, email: string, password: string) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || typeof data?.message !== "string" || !data.message.trim()) {
      throw new Error(data?.message || "Registration failed.");
    }
    return data.message;
  },
  verifyEmail: async (token: string) => {
    const res = await fetch(`${API_URL}/auth/verify-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || typeof data?.message !== "string" || !data.message.trim()) {
      throw new Error(
        data?.message || "Could not verify your email. Please try again.",
      );
    }
    await initializeSession();
    if (get().session.status === "authenticated") {
      // Verification succeeded even if the profile reload fails.
      await get()
        .getUserProfile()
        .catch(() => {});
    }
    return data.message;
  },
  login: async (email: string, password: string) => {
    set({ session: { status: "authenticating", user: null } });
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message ?? "Login failed. Please try again.");
      }
      set({ session: { status: "authenticated", user: data.user } });
      return data.message;
    } catch (error) {
      set({ session: { status: "unauthenticated", user: null } });
      throw error;
    }
  },
  googleLogin: () => window.location.assign(`${API_URL}/auth/google`),
  resendVerificationEmail: async (email: string) => {
    const res = await fetch(`${API_URL}/auth/resend-verification-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim() }),
    });
    const data = await res.json().catch(() => null);
    const seconds = data?.retryAfterSeconds;
    const retryAfterSeconds =
      Number.isFinite(seconds) && seconds >= 0 ? Math.ceil(seconds) : undefined;
    if (!res.ok || typeof data?.message !== "string" || !data.message.trim()) {
      throw new Error(
        data?.message || "Resend verification email failed. Please try again.",
        {
          cause: { retryAfterSeconds },
        },
      );
    }
    return { message: data.message, retryAfterSeconds };
  },
  forgetPassword: async (email: string) => {
    const res = await fetch(`${API_URL}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || typeof data?.message !== "string" || !data.message.trim()) {
      throw new Error(
        data?.message ||
          "Could not request a password reset. Please try again.",
      );
    }
    return data.message;
  },
  resetPassword: async (token: string, newPassword: string) => {
    const res = await fetch(`${API_URL}/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: token.trim(), newPassword }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || typeof data?.message !== "string" || !data.message.trim()) {
      throw new Error(
        data?.message || "Password reset failed. Please try again.",
      );
    }
    return data.message;
  },
  getUserProfile: async () => {
    const session = get().session;
    try {
      const profile = await get().protectedRequest("/users/me", {
        method: "GET",
      });
      if (!profile?.user)
        throw new Error("Profile response did not include a user.");
      const { user, message } = profile;
      if (get().session === session)
        set({ session: { status: "authenticated", user } });
      return message ?? "Profile loaded.";
    } catch (error) {
      if (get().session === session && session.status === "authenticating") {
        set({ session: { status: "error", user: null } });
      }
      throw error;
    }
  },
  protectedRequest: async (route, options) => {
    const session = get().session;
    const request = () =>
      fetch(`${API_URL}${route}`, { ...options, credentials: "include" });
    let response = await request();
    if (response.status === 401 && get().session === session) {
      const refresh = await fetch(`${API_URL}/auth/refresh-token`, {
        method: "POST",
        credentials: "include",
      });
      response = refresh.ok ? await request() : refresh;
    }
    if (response.status === 401 && get().session === session) {
      set({ session: { status: "unauthenticated", user: null } });
      throw new Error("Session expired. Please log in again.");
    }
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(data?.message ?? "Request failed. Please try again.");
    }
    return data;
  },
  logout: async () => {
    const res = await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || typeof data?.message !== "string" || !data.message.trim()) {
      throw new Error(data?.message || "Logout failed. Please try again.");
    }
    set({ session: { status: "unauthenticated", user: null } });
    return data.message;
  },
  checkAuth: () => get().getUserProfile(),
}));
