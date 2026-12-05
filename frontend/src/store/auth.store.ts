import { create } from "zustand";
import type { AuthStore } from "../types";
import { AuthRequestError, postAuth } from "../lib/auth-api";

const API_URL = import.meta.env.VITE_API_URL;
// Share only in-flight requests: React Strict Mode must not consume a token twice.
const verificationRequests = new Map<string, Promise<string>>();
export const useAuth = create<AuthStore>((set) => ({
  session: { status: "authenticating", user: null },
  isLoading: false,
  fallback: undefined,
  data: undefined,
  clear: () => {
    set({ fallback: undefined });
  },
  register: async (name, email, password) => {
    set({ isLoading: true, fallback: undefined, data: undefined });
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message ?? "Registration failed");
      }
      set({ fallback: { scope: "register", message: data.message } });
      return data.message;
    } catch (error) {
      const errMessage =
        error instanceof Error ? error.message : "Error Register";
      set({ fallback: { scope: "register", error: errMessage } });
      throw new Error(errMessage);
    } finally {
      set({ isLoading: false });
    }
  },
  verifyEmail: (token: string) => {
    const pendingRequest = verificationRequests.get(token);
    if (pendingRequest) return pendingRequest;

    set({ isLoading: true, data: undefined });
    const request = postAuth(
      "verify-email",
      { token },
      "Could not verify your email. Please try again.",
    )
      .then(({ message }) => {
        set({ fallback: { message, scope: "verifyEmail" } });
        return message;
      })
      .catch((error: unknown) => {
        const message =
          error instanceof Error
            ? error.message
            : "Could not verify your email.";
        set({ fallback: { error: message, scope: "verifyEmail" } });
        throw error;
      })
      .finally(() => {
        verificationRequests.delete(token);
        set({ isLoading: false });
      });

    verificationRequests.set(token, request);
    return request;
  },
  login: async (email: string, password: string) => {
    const fallbackMessage = "Login failed. Please try again.";
    try {
      set({
        isLoading: true,
        fallback: undefined,
        data: undefined,
        session: { status: "authenticating", user: null },
      });
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        // critical for cookie-based auth across frontend/backend origins
        // when browser must accept Set-Cookie from backend response like /verify-email, /login
        // browser must send existing cookie to backend like /check-auth, /logout or any protected routes
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message ?? fallbackMessage);
      }
      set({
        session: { status: "authenticated", user: data.user },
        fallback: { message: data.message, scope: "login" },
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : fallbackMessage;
      set({
        session: { status: "unauthenticated", user: null },
        fallback: { error: errorMessage, scope: "login" },
      });
      throw new Error(errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },
  googleLogin: async () => {
    set({ isLoading: true, fallback: undefined, session: undefined });
    try {
      window.location.href = `${API_URL}/auth/google`;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Google login failed";
      set({ fallback: { error: errorMessage, scope: "googleLogin" } });
    } finally {
      set({ isLoading: false });
    }
  },
  resendVerificationEmail: async (email: string) => {
    set({ isLoading: true, data: undefined });
    try {
      const result = await postAuth(
        "resend-verification-email",
        { email: email.trim() },
        "Resend verification email failed. Please try again.",
      );
      set({
        fallback: { message: result.message, scope: "resendVerificationEmail" },
      });
      return result;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Resend verification email failed";
      set({
        fallback: {
          error: message,
          scope: "resendVerificationEmail",
        },
        data: {
          retryAfter:
            error instanceof AuthRequestError
              ? error.retryAfterSeconds
              : undefined,
        },
      });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },
  forgetPassword: async (email: string) => {
    const fallbackMessage =
      "Could not request a password reset. Please try again.";
    try {
      set({ isLoading: true, fallback: undefined, data: undefined });
      const res = await fetch(`${API_URL}/auth/forgot-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message ?? fallbackMessage);
      }
      set({
        fallback: {
          message: data.message,
          scope: "forgetPassword",
        },
      });
      return data.message;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : fallbackMessage;
      console.log(errorMessage);
      set({
        fallback: {
          error: errorMessage,
          scope: "forgetPassword",
        },
      });
      throw new Error(fallbackMessage);
    } finally {
      set({ isLoading: false });
    }
  },
  resetPassword: async (token: string, newPassword: string) => {
    const fallbackMessage = "Password reset failed. Please try again.";
    if (!token || !newPassword) return;
    const targetToken = token.trim();
    const targetPassword = newPassword.trim();
    let data: any;
    try {
      set({
        fallback: undefined,
        data: undefined,
        isLoading: true,
      });
      const res = await fetch(`${API_URL}/auth/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token: targetToken,
          newPassword: targetPassword,
        }),
      });

      data = await res.json();
      if (!res.ok) {
        const errorMessage = data.message ?? fallbackMessage;
        throw new Error(errorMessage);
      }
      console.log("success: ", data.message);
      set({ fallback: { message: data?.message, scope: "resetPassword" } });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : fallbackMessage;
      set({ fallback: { error: errorMessage, scope: "resetPassword" } });
      throw new Error(errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },
  getUserProfile: async () => {
    const fallbackMessage = "Could not fetch user profile. Please try again.";
    try {
      set({
        isLoading: true,
        fallback: undefined,
        data: undefined,
        session: { status: "authenticating", user: null },
      });
      const res = await fetch(`${API_URL}/users/me`, {
        method: "GET",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message ?? fallbackMessage);
      }
      set({
        session: { status: "authenticated", user: data.user },
        fallback: { message: data.message, scope: "getUserProfile" },
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : fallbackMessage;
      set({
        fallback: { error: errorMessage, scope: "getUserProfile" },
        session: { status: "unauthenticated", user: null },
      });
      throw new Error(errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },
  protectedRequest: async (route: string, options: RequestInit = {}) => {
    const fallbackMessage = "Request failed. Please try again.";
    try {
      set({
        isLoading: true,
        fallback: undefined,
        data: undefined,
      });
      function makeRequest() {
        return fetch(`${API_URL}${route}`, {
          ...options,
          credentials: "include",
        });
      }
      let res = await makeRequest();
      if (res.status === 401) {
        const refresh = await fetch(`${API_URL}/auth/refresh-token`, {
          method: "POST",
          credentials: "include",
        });
        if (!refresh.ok) {
          set({ session: { status: "unauthenticated", user: null } });
          throw new Error("Session expired. Please log in again.");
        }
        res = await makeRequest(); // Retry once
      }
      // Read the final response body once.
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        if (res.status === 401) {
          set({ session: { status: "unauthenticated", user: null } });
        }
        throw new Error(data?.message ?? fallbackMessage);
      }
      set({
        data,
        fallback: data?.message
          ? { message: data.message, scope: "protectedRequest" }
          : undefined,
        session: { status: "authenticated", user: data?.user ?? null },
      });
      return data;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : fallbackMessage;
      set({ fallback: { error: errorMessage, scope: "protectedRequest" } });
      throw new Error(errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },
  logout: async () => {
    const fallbackMessage = "Logout failed. Please try again.";
    try {
      set({
        isLoading: true,
        fallback: undefined,
        data: undefined,
        session: { status: "authenticating", user: null },
      });
      const res = await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message ?? fallbackMessage);
      }
      set({
        session: { status: "unauthenticated", user: null },
        fallback: { message: data.message, scope: "logout" },
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : fallbackMessage;
      set({ fallback: { error: errorMessage, scope: "logout" } });
      throw new Error(errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },
  checkAuth: async () => {
    const fallbackMessage = "Check auth failed. Please try again.";
    try {
      set({
        isLoading: true,
        fallback: undefined,
        data: undefined,
        session: { status: "authenticating", user: null },
      });
      const res = await fetch(`${API_URL}/auth/check-auth`, {
        method: "GET",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message ?? fallbackMessage);
      }
      set({
        session: { status: "authenticated", user: data.user },
        fallback: { message: data.message, scope: "checkAuth" },
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : fallbackMessage;
      set({
        session: { status: "unauthenticated", user: null },
        fallback: { error: errorMessage, scope: "checkAuth" },
      });
      throw new Error(errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },
}));
