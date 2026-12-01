import { useState, type FormEvent } from "react";
import Field from "../components/auth/field";
import Footer from "../components/auth/footer";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../store/auth.store";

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
      const message = await forgetPassword(email);
      console.log("fallback?.message!:", fallback?.message!)
    } catch (error) {
      console.log("error:", fallback?.error)
      if (error instanceof Error) {
        console.log("error.message:", fallback?.message)
      }
    }
  }

  return (
    <section className="form-panel">
      <div className="form-inner">
        <div className="form-heading">
          <h1>Forgot your password?</h1>
          <p className="subtitle">
            Enter your email to request a password reset link.
          </p>
        </div>
        {fallback?.error && (
          <div className="feedback error" role="alert">
            {fallback.error}
          </div>
        )}
        {fallback?.message && (
          <div className="feedback success" role="status">
            {fallback.message}
          </div>
        )}
        <form onSubmit={submit} className="auth-form">
          <Field
            label="Email address"
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={setEmail}
            autoComplete="email"
          />
          <button className="primary-button" disabled={isLoading}>
            {isLoading ? "Sending link…" : "Send reset link"}{" "}
            <ArrowRight size={17} />
          </button>
          <Link className="back-link" to="/login">
            <ArrowLeft size={15} /> Back to sign in
          </Link>
        </form>
      </div>
      <Footer />
    </section>
  );
}
