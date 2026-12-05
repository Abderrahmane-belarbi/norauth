export type UserRole = "USER" | "ADMIN" 

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  picture?: string | null;
  role: UserRole;
  emailVerified: boolean;
  createdAt?: string;
}

export type SessionState =
  | { status: 'authenticating'; user: null }
  | { status: 'authenticated'; user: SessionUser }
  | { status: 'unauthenticated'; user: null }
  | { status: 'error', user: null | SessionUser }

type AuthData = {
  retryAfter?: number | undefined
}
type Scope = "register" | "verifyEmail" | "login" | "googleLogin" | "resendVerificationEmail" | "forgetPassword" | "resetPassword" | "getUserProfile" | "protectedRequest" | "logout" | "checkAuth"
type AuthFallback = {
  scope: Scope
  message?: string | undefined;
  error?: string | undefined
}

export type VerificationEmailResult = {
  message: string;
  retryAfterSeconds?: number;
};

export type AuthStore = {
  session?: SessionState;
  isLoading?: boolean;
  data?: AuthData;
  fallback?: AuthFallback;
  register: (name: string, email: string, password: string) => Promise<string>;
  verifyEmail: (token: string) => Promise<string>;
  resendVerificationEmail: (email: string) => Promise<VerificationEmailResult>;
  login: (email: string, password: string) => Promise<void>;
  googleLogin: () => Promise<void>;
  forgetPassword: (email: string) => Promise<string>;
  resetPassword: (token: string, newPassword: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  getUserProfile: () => Promise<void>;
  protectedRequest: (route: string, options: RequestInit) => Promise<any>;
  clear: () => void;
}
