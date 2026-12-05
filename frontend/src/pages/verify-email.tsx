import {
  ArrowRight,
  CheckCircle2,
  Inbox,
  LoaderCircle,
  RefreshCw,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import Field from "../components/auth/field";
import Footer from "../components/auth/footer";
import { useAuth } from "../store/auth.store";
import { AuthRequestError } from "../lib/auth-api";
import {
  getCooldownSeconds,
  getRemainingSeconds,
  normalizeEmail,
  readCooldownDeadline,
  saveCooldownDeadline,
} from "../lib/utils/auth.utils";

const cooldownKeyPrefix =
  import.meta.env.VITE_EMAIL_VERIFICATION_RESEND_AVAILABLE_AT_KEY ||
  "emailVerificationResendAvailableAt";
const defaultCooldown = getCooldownSeconds(
  import.meta.env.VITE_EMAIL_VERIFICATION_COOLDOWN,
);
const primaryButtonClassName =
  "flex h-auto min-h-12 items-center justify-center gap-2.5 rounded-[9px] border-0 bg-[#25382e] px-5 py-3 text-[14px]! leading-[1.5]! font-[650]! text-white! transition-[background,transform] duration-180 hover:-translate-y-px hover:bg-[#344c3e] disabled:cursor-wait disabled:opacity-65";

type VerificationResult = {
  token: string;
  status: "success" | "error";
  message: string;
};

export function VerifyEmail() {
  const verifyEmail = useAuth((state) => state.verifyEmail);
  const resendVerificationEmail = useAuth(
    (state) => state.resendVerificationEmail,
  );
  const location = useLocation();
  const [search] = useSearchParams();
  const token = search.get("token")?.trim() ?? "";
  const passedEmail: unknown = location.state?.email;
  const initialEmail =
    typeof passedEmail === "string" ? passedEmail : (search.get("email") ?? "");
  const [email, setEmail] = useState(initialEmail);
  const [delivery, setDelivery] = useState<"idle" | "sending" | "sent">("idle");
  const [sentEmail, setSentEmail] = useState("");
  const [verification, setVerification] = useState<VerificationResult | null>(
    null,
  );
  const [showInboxMessage, setShowInboxMessage] = useState(false);
  const [notice, setNotice] = useState("");
  const [showResendError, setShowResendError] = useState(false);
  const error = useAuth((state) => showResendError && state.fallback?.scope === "resendVerificationEmail" ? state.fallback.error : undefined);
  const [deadlines, setDeadlines] = useState<Record<string, number>>({});
  const [now, setNow] = useState(() => Date.now());
  const sending = useRef(false);
  const normalizedEmail = normalizeEmail(email);
  const savedDeadline = useMemo(
    () => readCooldownDeadline(normalizedEmail, cooldownKeyPrefix),
    [normalizedEmail],
  );
  const deadline = deadlines[normalizedEmail] ?? savedDeadline;
  const cooldown = getRemainingSeconds(deadline, now);
  const isCoolingDown = cooldown > 0;
  const isSending = delivery === "sending";
  const isVerifying = Boolean(token) && verification?.token !== token;
  const verified =
    Boolean(token) &&
    verification?.token === token &&
    verification.status === "success";
  const verificationError =
    verification?.token === token && verification.status === "error"
      ? verification.message
      : "";

  useEffect(() => {
    if (!token) return;
    let active = true;
    // The store shares in-flight requests, including Strict Mode's second setup.
    void verifyEmail(token).then(
      (message) => {
        if (active) setVerification({ token, status: "success", message });
      },
      (requestError: unknown) => {
        if (active) {
          setVerification({
            token,
            status: "error",
            message:
              requestError instanceof Error
                ? requestError.message
                : "Could not verify your email. Please try again.",
          });
        }
      },
    );
    return () => {
      active = false;
    };
  }, [token, verifyEmail]);

  useEffect(() => {
    if (!isCoolingDown) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [isCoolingDown]);

  function startCooldown(targetEmail: string, seconds: number) {
    const nextDeadline = saveCooldownDeadline(
      targetEmail,
      seconds,
      cooldownKeyPrefix,
    );
    setDeadlines((current) => ({
      ...current,
      [normalizeEmail(targetEmail)]: nextDeadline,
    }));
    setNow(Date.now());
  }

  async function resendEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const targetEmail = normalizeEmail(email);
    if (!targetEmail || sending.current || getRemainingSeconds(deadline) > 0) {
      setNow(Date.now());
      return;
    }
    sending.current = true;
    setDelivery("sending");
    setNotice("");
    setShowResendError(false);
    try {
      const result = await resendVerificationEmail(targetEmail);
      startCooldown(targetEmail, result.retryAfterSeconds ?? defaultCooldown);
      setSentEmail(targetEmail);
      setNotice(result.message);
      setDelivery("sent");
      setShowInboxMessage(true);
    } catch (requestError) {
      if (
        requestError instanceof AuthRequestError &&
        requestError.retryAfterSeconds !== undefined
      ) {
        startCooldown(targetEmail, requestError.retryAfterSeconds);
      }
      setShowResendError(true);
      setDelivery("idle");
      setShowInboxMessage(false);
    } finally {
      sending.current = false;
    }
  }

  return (
    <section className="flex min-h-dvh min-w-0 flex-col bg-white [&_a:focus-visible]:rounded-[3px] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-[5px] [&_a:focus-visible]:outline-[#6b8c78]">
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 px-8 py-6 text-xs text-[#8b918e] max-[800px]:text-[11px] max-[480px]:p-5">
        <span>Already verified?</span>
        <Link
          className="flex items-center gap-1.25 font-bold text-[#42564b]!"
          to="/login"
        >
          Sign in <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>

      <div className="m-auto flex w-[min(calc(100%-64px),432px)] shrink-0 flex-col gap-8 py-10 max-[480px]:w-[calc(100%-40px)] max-[480px]:gap-6 max-[480px]:py-8">
        <div className="m-0 flex flex-col gap-2">
          <span className="m-0 block text-[10px] leading-[1.6] font-bold tracking-[1.5px] text-[#6d8373] uppercase">
            {verified ? "All set" : "One last step"}
          </span>
          <h1 className="m-0 text-[clamp(28px,2.5vw,34px)] leading-[1.2] font-[650] tracking-[-1.1px] text-[#202724]">
            {verified
              ? "You're all verified."
              : isVerifying
                ? "Verifying your email"
                : "Verify your email"}
          </h1>
          <p className="m-0 text-[14px] leading-[1.65] text-[#818b86]">
            {verified
              ? "Your email is confirmed. You're ready to sign in."
              : isVerifying
                ? "Just a moment while we check your verification link."
                : verificationError
                  ? "Request a new verification link to continue."
                  : "A quick check, and you're ready to get started."}
          </p>
        </div>
        {token ? (
          <div className="flex min-w-0 flex-col gap-4">
            <div
              className="flex items-start gap-3 rounded-xl border border-[#e3ebe5] bg-[#f8faf7] p-5 text-[#52705a] max-[480px]:p-4"
              role={verificationError ? "alert" : "status"}
              aria-live={verificationError ? "assertive" : "polite"}
              aria-atomic="true"
            >
              {verified ? (
                <CheckCircle2
                  size={20}
                  className="mt-0.5 flex-none"
                  aria-hidden="true"
                />
              ) : verificationError ? (
                <X size={20} className="mt-0.5 flex-none" aria-hidden="true" />
              ) : (
                <LoaderCircle
                  size={20}
                  className="mt-0.5 flex-none animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0 wrap-anywhere">
                <strong className="mb-1 block text-[13px] leading-normal font-[650] text-[#3a5142]">
                  {verified
                    ? "Email verified successfully"
                    : verificationError
                      ? "We couldn't verify your email"
                      : "Checking your link…"}
                </strong>
                <p className="m-0 text-[13px] leading-[1.65] text-[#738076]">
                  {verified
                    ? verification?.message
                    : verificationError ||
                      "This should only take a few seconds."}
                </p>
              </div>
            </div>
            {verified ? (
              <Link className={primaryButtonClassName} to="/login">
                Continue to sign in
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            ) : verificationError ? (
              <Link
                className={primaryButtonClassName}
                to="/verify-email"
                state={{ email }}
              >
                Request a new link
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            ) : (
              <button className={primaryButtonClassName} type="button" disabled>
                Verifying your email…
              </button>
            )}
          </div>
        ) : (
          <form className="flex min-w-0 flex-col gap-4" onSubmit={resendEmail}>
            <div className="flex min-w-0 flex-col gap-4">
              {showInboxMessage ? (
                <div
                  className="m-0 grid grid-cols-[36px_minmax(0,1fr)_32px] items-start gap-3 rounded-xl border border-[#e3ebe5] bg-[#f8faf7] p-4 text-[#52705a] max-[480px]:grid-cols-[32px_minmax(0,1fr)_32px] max-[480px]:gap-2 max-[480px]:p-3.5"
                  role="status"
                  aria-live="polite"
                >
                  <span
                    className="grid size-9 flex-none place-items-center rounded-[10px] bg-[#eaf0eb] text-[#5b7b66] max-[480px]:size-8"
                    aria-hidden="true"
                  >
                    <Inbox size={21} strokeWidth={1.5} />
                  </span>

                  <div className="min-w-0 wrap-anywhere">
                    <strong className="mb-1 block text-[13px] leading-normal font-[650] text-[#3a5142]">
                      Check your inbox
                    </strong>
                    <p className="m-0 text-[13px] leading-[1.65] text-[#738076]">
                      {notice} Click the link we emailed to {sentEmail} to
                      verify your address.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="grid size-8 place-items-center self-start rounded-md border-0 bg-transparent p-2 text-gray-500 hover:text-gray-900 focus-visible:rounded-[3px] focus-visible:outline-2 focus-visible:outline-offset-[5px] focus-visible:outline-[#6b8c78]"
                    aria-label="Dismiss inbox message"
                    onClick={() => setShowInboxMessage(false)}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <Field
                  label="Email address"
                  id="email"
                  type="email"
                  size="md"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(value) => {
                    setEmail(value);
                    setNow(Date.now());
                    setShowResendError(false);
                    setNotice("");
                    if (delivery === "sent") setDelivery("idle");
                  }}
                  autoComplete="email"
                  disabled={isSending}
                />
              )}
              {error && (
                <p className="text-red-900 text-sm" role="alert">
                  {error}
                </p>
              )}
              <div className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1 p-0 text-xs leading-normal text-[#7e8981] max-[360px]:flex-col max-[360px]:items-start">
                <span>Didn't receive an email?</span>
                <button
                  className="inline-flex min-h-9 shrink-0 items-center gap-1.5 border-0 bg-transparent px-0 py-2 text-[12px]! leading-normal! font-bold! whitespace-nowrap text-[#42694e] underline-offset-[3px] enabled:hover:text-[#25382e] enabled:hover:underline focus-visible:rounded-[3px] focus-visible:outline-2 focus-visible:outline-offset-[5px] focus-visible:outline-[#6b8c78] disabled:cursor-not-allowed disabled:text-[#8c9990]"
                  type="submit"
                  disabled={!email.trim() || isSending || isCoolingDown}
                >
                  {isSending ? (
                    <LoaderCircle
                      size={14}
                      className="animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                  ) : (
                    <RefreshCw size={14} aria-hidden="true" />
                  )}
                  {isSending
                    ? "Sending…"
                    : isCoolingDown
                      ? `Resend in ${cooldown}s`
                      : "Send email"}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
      <Footer />
    </section>
  );
}
