import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../store/auth.store";
import Footer from "../components/auth/footer";
import Message from "../components/shared/message";

export default function ForgetPassword() {
  const { forgetPassword, isLoading, fallback } = useAuth();
  const [email, setEmail] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (email.toLowerCase().includes("unknown")) {
      //setError("Invalid email. We couldn’t find an account with that address.");
      return;
    }
    try {
      await forgetPassword(email);
      console.log("fallback?.message:", fallback?.message);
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
        {fallback?.error && (
          <Message status="error" message={fallback.error} />
        )}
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
            disabled={isLoading}
          >
            {isLoading ? "Sending link…" : "Send reset link"}{" "}
            <ArrowRight size={17} />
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
