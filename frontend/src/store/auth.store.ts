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
  message: undefined,
  error: undefined,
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
      return data.message;
    } catch (error) {
      const errMessage =
        error instanceof Error ? error.message : "Error Register";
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
        set({ fallback: { message } });
        return message;
      })
      .catch((error: unknown) => {
        const message =
          error instanceof Error
            ? error.message
            : "Could not verify your email.";
        set({ fallback: { error: message } });
        throw error;
      })
      .finally(() => {
        verificationRequests.delete(token);
        set({ isLoading: false });
      });

    verificationRequests.set(token, request);
    return request;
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
        fallback: { message: result.message },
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
    set({ isLoading: true, fallback: undefined, data: undefined });
    const fallbackMessage =
      "Could not request a password reset. Please try again.";
    try {
      set({ isLoading: true });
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
        },
      });
      throw new Error(fallbackMessage);
    } finally {
      set({ isLoading: false });
    }
  },
  resetPassword: async (token: string, newPassword: string) => {
    set({
      fallback: undefined,
      data: undefined,
      message: undefined,
      error: undefined,
    });
    const fallbackMessage = "Password reset failed. Please try again.";
    if (!token || !newPassword) return;
    const targetToken = token.trim();
    const targetPassword = newPassword.trim();
    let data: any;
    try {
      set({ isLoading: true });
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
      console.log("success in try data.message", data.message);
      set({ message: data?.message });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : fallbackMessage;
      console.log("catch error", error);
      set({ error: errorMessage });
      throw new Error(errorMessage);
    } finally {
      set({ isLoading: false });
    }
  },
}));
