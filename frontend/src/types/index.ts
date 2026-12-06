export type UserRole = "USER" | "ADMIN" 

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  picture?: string | null;
  role: UserRole;
  emailVerified: boolean;
  createdAt?: Date;
}

export type SessionState =
  | { status: 'authenticating'; user: null }
  | { status: 'authenticated'; user: SessionUser }
  | { status: 'unauthenticated'; user: null }
  | { status: 'error', user: null | SessionUser }

export type VerificationEmailResult = {
  message: string;
  retryAfterSeconds?: number;
};

export type AuthStore = {
  session: SessionState;
  register: (name: string, email: string, password: string) => Promise<string>;
  verifyEmail: (token: string) => Promise<string>;
  resendVerificationEmail: (email: string) => Promise<VerificationEmailResult>;
  login: (email: string, password: string) => Promise<string>;
  googleLogin: () => void;
  forgetPassword: (email: string) => Promise<string>;
  resetPassword: (token: string, newPassword: string) => Promise<string>;
  logout: () => Promise<string>;
  checkAuth: () => Promise<string>;
  getUserProfile: () => Promise<string>;
  protectedRequest: (route: string, options: RequestInit) => Promise<{ user?: SessionUser; message?: string } | null>;
}
