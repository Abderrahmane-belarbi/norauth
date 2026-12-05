import { ArrowRight, CheckCircle2, LoaderCircle, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Field from "../components/auth/field";
import Footer from "../components/auth/footer";
import { useAuth } from "../store/auth.store";

const primaryButtonClassName =
  "flex h-auto min-h-12 items-center justify-center gap-2.5 rounded-[9px] border-0 bg-[#25382e] px-5 py-3 text-[14px]! leading-[1.5]! font-[650]! text-white! transition-[background,transform] duration-180 hover:-translate-y-px hover:bg-[#344c3e]";

export default function ResetPassword() {
  const { isLoading, fallback: feedback, resetPassword } = useAuth();
  const fallback = feedback?.scope === "resetPassword" ? feedback : undefined;
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [search] = useSearchParams();
  const navigate = useNavigate();
  useEffect(() => {
    const targetToken = search.get("token");
    setToken(targetToken);
    if (!targetToken) {
      navigate("/forgot-password");
    }
    console.log(targetToken);
  }, []);
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !confirmPassword || !password) return;
    if (password !== confirmPassword) return;
    try {
      await resetPassword(token, confirmPassword);
      console.log("fallback?.message", fallback?.message);
    } catch {
      console.log("fallback?.error", fallback?.error);
    }
  }
  return (
    <section className="flex min-h-dvh min-w-0 flex-col bg-white [&_a:focus-visible]:rounded-[3px] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-[5px] [&_a:focus-visible]:outline-[#6b8c78]">
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 px-8 py-6 text-xs text-[#8b918e] max-[800px]:text-[11px] max-[480px]:p-5">
        <span>Remember your password?</span>
        <Link
          className="flex items-center gap-1.25 font-bold text-[#42564b]!"
          to="/login"
        >
          Sign in <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>

      <div className="m-auto flex w-[min(calc(100%-64px),432px)] shrink-0 flex-col gap-7 py-10 max-[480px]:w-[calc(100%-40px)] max-[480px]:gap-6 max-[480px]:py-8">
        <div className="m-0 flex flex-col gap-2">
          <span className="m-0 block text-[10px] leading-[1.6] font-bold tracking-[1.5px] text-[#6d8373] uppercase">
            Account security
          </span>
          <h1 className="m-0 text-[clamp(28px,2.5vw,34px)] leading-[1.2] font-[650] tracking-[-1.1px] text-[#202724]">
            {fallback?.message
              ? "You're all set."
              : isLoading
                ? "Resetting your password"
                : "Choose a new password"}
          </h1>
          <p className="m-0 text-[14px] leading-[1.65] text-[#818b86]">
            {fallback?.message
              ? "Your password is reseted. You're ready to sign in."
              : isLoading
                ? "Just a moment while we check your resetting link."
                : "Create a new password to get back into your account."}
          </p>
        </div>

        {isLoading && !fallback ? (
          <div className="flex min-w-0 flex-col gap-4">
            <div
              className="flex items-start gap-3 rounded-xl border border-[#e3ebe5] bg-[#f8faf7] p-5 text-[#52705a] max-[480px]:p-4"
              aria-atomic="true"
            >
              <LoaderCircle
                size={20}
                className="mt-0.5 flex-none animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
              <div className="min-w-0 wrap-anywhere">
                <strong className="mb-1 block text-[13px] leading-normal font-[650] text-[#3a5142]">
                  Checking your link…
                </strong>
                <p className="m-0 text-[13px] leading-[1.65] text-[#738076]">
                  This should only take a few seconds.
                </p>
              </div>
            </div>
            <button className={primaryButtonClassName} type="button" disabled>
              Resetting password…
            </button>
          </div>
        ) : fallback?.message ? (
          <div className="flex min-w-0 flex-col gap-4">
            <div
              className="flex items-start gap-3 rounded-xl border border-[#e3ebe5] bg-[#f8faf7] p-5 text-[#52705a] max-[480px]:p-4"
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              <CheckCircle2
                size={20}
                className="mt-0.5 flex-none"
                aria-hidden="true"
              />
              <div className="min-w-0 wrap-anywhere">
                <strong className="mb-1 block text-[13px] leading-normal font-[650] text-[#3a5142]">
                  Password reset successfully
                </strong>
                <p className="m-0 text-[13px] leading-[1.65] text-[#738076]">
                  {fallback.message}
                </p>
              </div>
            </div>
            <Link className={primaryButtonClassName} to="/login">
              Continue to sign in
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        ) : fallback?.error ? (
          <div className="flex min-w-0 flex-col gap-4">
            <div
              className="flex items-start gap-3 rounded-xl border border-[#e3ebe5] bg-[#f8faf7] p-5 text-[#52705a] max-[480px]:p-4"
              role="alert"
              aria-live="assertive"
              aria-atomic="true"
            >
              <X size={20} className="mt-0.5 flex-none" aria-hidden="true" />
              <div className="min-w-0 wrap-anywhere">
                <strong className="mb-1 block text-[13px] leading-normal font-[650] text-[#3a5142]">
                  We couldn't reset your password
                </strong>
                <p className="m-0 text-[13px] leading-[1.65] text-[#738076]">
                  {fallback.error}
                </p>
              </div>
            </div>
            <Link
              className={primaryButtonClassName}
              to="/verify-email"
              state={{ token }}
            >
              Request a new link
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="flex min-w-0 flex-col gap-4">
            <Field
              label="New password"
              id="password"
              type="password"
              size="md"
              placeholder="Enter a new password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
            />
            <Field
              label="Confirm new password"
              id="confirm-password"
              type="password"
              size="md"
              placeholder="Enter your new password again"
              value={confirmPassword}
              onChange={setConfirmPassword}
              autoComplete="new-password"
            />

            <p className="m-0 text-[12px] leading-[1.6] text-[#818b86]">
              For a stronger password, use at least 8 characters and combine
              words, numbers, or symbols.
            </p>

            <button className={primaryButtonClassName} type="submit">
              Reset password
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </form>
        )}
      </div>
      <Footer />
    </section>
  );
}
