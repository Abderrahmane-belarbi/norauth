import { useState, type FormEvent } from "react";
import Field from "../components/auth/field";
import Footer from "../components/auth/footer";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../store/auth.store";

export default function ForgetPassword() {
  const { forgetPassword, isLoading, fallback } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (email.toLowerCase().includes("unknown")) {
      setError("Invalid email. We couldn’t find an account with that address.");
      return;
    }
    try {
      const message = await forgetPassword(email);
      setNotice(message);
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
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
        {error && (
          <div className="feedback error" role="alert">
            {error}
          </div>
        )}
        {notice && (
          <div className="feedback success" role="status">
            {notice}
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
