import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, LoaderCircle, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../store/auth.store";
import Footer from "../components/auth/footer";
import Message from "../components/shared/message";

const forgetPasswordCooldown = Number(import.meta.env.VITE_FORGET_PASSWORD_COOLDOWN);
const cooldownKeyPrefix = String(import.meta.env.VITE_FORGET_PASSWORD_RESEND_AVAILABLE_AT_KEY);
export default function ForgetPassword() {
  const { forgetPassword, isLoading, fallback } = useAuth();
  const [email, setEmail] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const isCoolingDown = cooldown > 0;
  const [deadline, setDeadline] = useState<number | null>(null);

  useEffect(() => {
    const deadline = Number(window.sessionStorage.getItem(cooldownKeyPrefix));
    if(!deadline || deadline < Date.now() ) return
    setCooldown(Math.ceil(Math.max((deadline - Date.now()) / 1000, 0)))
    setDeadline(deadline)
  }, [])

  useEffect(() => {
    if(!isCoolingDown) return
    const cooldownInterval = window.setInterval(() => {
      setCooldown(getRemainingSeconds());
      console.log("getRemainingSeconds:", getRemainingSeconds());
    }, 1000);
    return () => window.clearInterval(cooldownInterval)
  }, [isCoolingDown, deadline]);

  function getRemainingSeconds() {
    if(!isCoolingDown) return 0
    return Math.ceil(Math.max((deadline! - Date.now()) / 1000, 0));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(isCoolingDown || !email) return;

    try {
      await forgetPassword(email);
      console.log("forgetPasswordCooldown: ", forgetPasswordCooldown);
      setCooldown(forgetPasswordCooldown);
      const nextDeadline = Date.now() + forgetPasswordCooldown * 1000;
      setDeadline(nextDeadline);
      window.sessionStorage.setItem(cooldownKeyPrefix, String(nextDeadline));
      console.log("deadline:", deadline);
    } catch (error) {
      console.log("error:", fallback?.error);
      if (error instanceof Error) {
        console.log("error.message:", fallback?.message);
      }
    }
  }

  return (
    <section className="flex min-h-screen flex-col bg-white">
      <div className="m-auto w-[calc(100%-56px)] max-w-102.5 pt-5 pb-10.5 max-[800px]:w-[calc(100%-48px)] max-[800px]:py-9.5 max-[480px]:pt-7 max-[480px]:pb-8.75">
        <div className="mb-7.5">
          <h1 className="m-0 text-[32px] leading-[1.15] font-[650] tracking-[-1.35px] text-[#202724] max-[480px]:text-[29px]">
            Forgot your password?
          </h1>
          <p className="mt-2.25 text-[13px] leading-[1.65] text-[#818b86]">
            Enter your email to request a password reset link.
          </p>
        </div>
        {fallback?.error && <Message status="error" message={fallback.error} />}
        {fallback?.message && (
          <Message status="success" message={fallback.message} />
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
                  className="verification-spinner"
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

          <Link
            className="mx-auto mt-0.5 flex items-center justify-center gap-1.75 text-[11px] font-semibold text-[#65776b]!"
            to="/login"
          >
            <ArrowLeft size={15} /> Back to sign in
          </Link>
        </form>
      </div>
      <Footer />
    </section>
  );
}
