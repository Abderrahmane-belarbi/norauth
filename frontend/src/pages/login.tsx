import { ArrowRight, CheckCircle2, ShieldCheck, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Brand } from "../components/brand";
import Field from "../components/auth/field";
import Footer from "../components/auth/footer";
import GoogleMark from "../components/svg/google-mark";
import { useAuth } from "../store/auth.store";

export default function Login() {
  const { login, session, googleLogin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const submittedHere = useRef(false);
  const [googlePending, setGooglePending] = useState(false);
  const location = useLocation();
  const [logoutMessage, setLogoutMessage] = useState<string>(location.state?.logoutMessage ?? "");

  function startGoogleLogin() {
    setGooglePending(true);
    setLogoutMessage("");
    setError("");
    try {
      googleLogin();
    } catch (cause) {
      setGooglePending(false);
      setError(cause instanceof Error ? cause.message : "Google sign-in failed.");
    }
  }

  useEffect(() => {
    if (session?.status !== "authenticated") return;
    // Already signed in when they opened /login.
    if (!submittedHere.current) {
      navigate("/", { replace: true });
      return;
    }
    // They signed in through this form. Wait for the message to render.
    if (!success) return;
    const timer = window.setTimeout(() => {
      navigate("/", { replace: true });
    }, 1500);
    return () => {
      window.clearTimeout(timer);
    };
  }, [session?.status, success, navigate]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submittedHere.current = true;
    setLogoutMessage("");
    try {
      setIsLoading(true);
      setError("");
      setSuccess("");
      const message = await login(email, password);
      setSuccess(message);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Login failed";
      setError(errorMessage);
      submittedHere.current = false;
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="flex min-h-dvh flex-col bg-white">
      <div className="flex items-center justify-end gap-1.5 px-[4%] py-5 text-xs text-[#8b918e] max-[800px]:px-[7%] max-[800px]:py-6 max-[800px]:text-[11px] max-[480px]:px-6 max-[480px]:py-5">
        <span>Don't have an account?</span>
        <Link
          className="flex items-center gap-1.25 font-bold text-[#42564b]!"
          to="/register"
        >
          Create account
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
      <div className="m-auto w-[min(410px,calc(100%-56px))] py-5 pb-10 max-[800px]:w-[min(410px,calc(100%-48px))] max-[800px]:py-10 max-[480px]:w-[calc(100%-48px)] max-[480px]:pt-7 max-[480px]:pb-9">
        <Link
          to="/"
          className="hidden max-[800px]:mb-8 max-[800px]:block"
          aria-label="Northstar home"
        >
          <Brand className="max-[800px]:text-[19px]" />
        </Link>
        <div className="mb-8">
          <h1 className="m-0 text-[32px] leading-[1.15] font-[650] tracking-[-1.35px] text-[#202724] max-[480px]:text-[29px]">
            Welcome back
          </h1>
          <p className="m-0 mt-2 text-sm leading-[1.65] text-[#818b86]">
            Enter your details to access your account.
          </p>
        </div>
        {(success || logoutMessage) && (
          <div
            className="-mt-2 mb-4 flex gap-2.5 rounded-[9px] border border-[#dfebe0] bg-[#f0f6f1] px-3.5 py-3 text-xs leading-[1.55] text-[#456d50]"
            role="status"
          >
            <CheckCircle2
              size={18}
              className="mt-px flex-none"
              aria-hidden="true"
            />
            <div className="min-w-0 wrap-anywhere">{success || logoutMessage}</div>
          </div>
        )}
        {error && (
          <div
            className="-mt-2 mb-4 flex gap-2.5 rounded-[9px] border border-[#f1ded9] bg-[#fff4f2] px-3.5 py-3 text-xs leading-[1.55] text-[#a84e44]"
            role="alert"
          >
            <X size={17} className="mt-px flex-none" aria-hidden="true" />
            <div className="min-w-0 wrap-anywhere">{error}</div>
          </div>
        )}
        <button
          className="flex h-12 w-full items-center justify-center gap-3 rounded-[9px] border border-[#e5e9e6] bg-white text-[13px] font-semibold text-[#303936] transition-[background,border-color] duration-180 hover:border-[#cbd5ce] hover:bg-[#f7f9f7] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[rgba(75,118,99,0.35)] disabled:cursor-wait disabled:opacity-65"
          type="button"
          onClick={startGoogleLogin}
          disabled={isLoading || googlePending || Boolean(success)}
        >
          <GoogleMark /> {googlePending ? "Opening Google…" : "Continue with Google"}
        </button>
        <div className="my-6 flex items-center gap-3.5 text-[11px] text-[#a2aaa5]">
          <span className="h-px flex-1 bg-[#edf0ee]" aria-hidden="true" />
          <span>or continue with email</span>
          <span className="h-px flex-1 bg-[#edf0ee]" aria-hidden="true" />
        </div>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <Field
            label="Email address"
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={setEmail}
            autoComplete="email"
            size="md"
          />
          <Field
            label="Password"
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            size="md"
          />
          <div className="-mt-2 flex justify-end">
            <Link
              className="text-xs font-[650] text-[#526f5d]"
              to="/forgot-password"
            >
              Forgot password?
            </Link>
          </div>
          <button
            className="flex h-12 items-center justify-center gap-3 rounded-[9px] border-0 bg-[#25382e] text-[13px] font-[650] text-white transition-[background,transform] duration-180 hover:-translate-y-px hover:bg-[#344c3e] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[rgba(75,118,99,0.35)] disabled:cursor-wait disabled:opacity-65"
            type="submit"
            disabled={isLoading || googlePending || Boolean(success)}
          >
            {isLoading ? "Signing in…" : "Sign in"}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>
        <p className="mx-auto mt-4 mb-0 max-w-82.5 text-center text-[11px] leading-[1.6] text-[#a0a8a3]">
          By continuing, you agree to our{" "}
          <a
            className="text-[#5e7568] underline decoration-1 underline-offset-2"
            href="#terms"
          >
            Terms
          </a>{" "}
          and{" "}
          <a
            className="text-[#5e7568] underline decoration-1 underline-offset-2"
            href="#privacy"
          >
            Privacy Policy
          </a>
          .
        </p>
        <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-[#a0a9a3]">
          <ShieldCheck
            size={15}
            className="text-[#82988a]"
            aria-hidden="true"
          />
          <span>For your security, sign out on shared devices.</span>
        </div>
      </div>
      <Footer />
    </section>
  );
}
