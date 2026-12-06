import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, LoaderCircle, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../store/auth.store";
import Footer from "../components/auth/footer";
import Message from "../components/shared/message";

import { getCooldownSeconds, getRemainingSeconds, readCooldownDeadline, saveCooldownDeadline } from "../lib/utils/auth.utils";

const forgetPasswordCooldown = getCooldownSeconds(import.meta.env.VITE_FORGET_PASSWORD_COOLDOWN);
const cooldownKey = import.meta.env.VITE_FORGET_PASSWORD_RESEND_AVAILABLE_AT_KEY || "forgotPasswordResendAvailableAt";

export default function ForgetPassword() {
  const forgetPassword = useAuth((state) => state.forgetPassword);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [email, setEmail] = useState("");
  const [deadline, setDeadline] = useState(() => readCooldownDeadline(cooldownKey));
  const [now, setNow] = useState(() => Date.now());
  const cooldown = getRemainingSeconds(deadline, now);
  const isCoolingDown = cooldown > 0;

  useEffect(() => {
    if (!isCoolingDown) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [isCoolingDown]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const targetEmail = email.trim();
    if (isLoading || isCoolingDown || !targetEmail) return;

    setIsLoading(true);
    setError("");
    setSuccess("");
    try {
      setSuccess(await forgetPassword(targetEmail));
      setNow(Date.now());
      setDeadline(saveCooldownDeadline(cooldownKey, forgetPasswordCooldown));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not request a password reset.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="flex min-h-screen flex-col bg-white">
      <div className="flex items-center justify-end gap-1.5 px-8 py-6 text-[#8b918e] text-[11px] ">
        <span>Reset your password?</span>
        <Link to="/login" className="flex items-center gap-1.25 text-[#42564b]! font-bold">
          Sign in <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
      <div className="m-auto w-[calc(100%-56px)] max-w-102.5 pt-5 pb-10.5 max-[800px]:w-[calc(100%-48px)] max-[800px]:py-9.5 max-[480px]:pt-7 max-[480px]:pb-8.75">
        <div className="mb-7.5">
          <h1 className="m-0 text-[32px] leading-[1.15] font-[650] tracking-[-1.35px] text-[#202724] max-[480px]:text-[29px]">
            Forgot your password?
          </h1>
          <p className="mt-2.25 text-[13px] leading-[1.65] text-[#818b86]">
            Enter your email to request a password reset link.
          </p>
        </div>
        {error && <Message status="error" message={error} />}
        {success && (
          <Message status="success" message={success} />
        )}
        <form onSubmit={submit} className="flex flex-col gap-4.25">
          <label className="flex flex-col gap-2" htmlFor="email">
            <span className="text-[11px] font-[650] text-[#38423d]">
              Email address
            </span>
            <span className="relative flex h-11.75 items-center rounded-lg border border-[#e5e9e6] bg-white transition-[border-color,box-shadow] duration-160 focus-within:border-[#6b8c78] focus-within:shadow-[0_0_0_3px_rgba(75,118,99,0.1)]">
              <input
                className="h-full w-full border-0 bg-transparent px-3.25 text-[12px]! text-[#28322d] outline-0 placeholder:text-[#aab1ad]"
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </span>
          </label>
          <button
            className="flex h-12.25 items-center justify-center gap-2.75 rounded-[9px] border-0 bg-[#25382e] text-[13px]! font-[650]! text-white transition-[background,transform] duration-180 hover:-translate-y-px hover:bg-[#344c3e] disabled:cursor-wait disabled:opacity-65"
            disabled={isLoading || !email || isCoolingDown}
          >
            {isLoading ? (
              <div className="flex gap-2 items-center">
                <p>Sending link</p>
                <LoaderCircle
                  size={14}
                  className="animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              </div>
            ) : (
              <div className="flex gap-2 items-center">
                {isCoolingDown ? (
                  <>
                    <p>{`Resend in ${cooldown}s`}</p>
                    <RefreshCw size={14} aria-hidden="true" />
                  </>
                ) : (
                  <>
                    <p>Send reset link</p>
                    <ArrowRight size={17} />
                  </>
                )}
              </div>
            )}
          </button>
        </form>
      </div>
      <Footer />
    </section>
  );
}
