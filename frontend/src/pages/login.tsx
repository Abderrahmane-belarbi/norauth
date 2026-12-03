import { ArrowRight, CheckCircle2, ShieldCheck, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Brand } from "../components/brand";
import { useState, type FormEvent } from "react";
import GoogleMark from "../components/svg/google-mark";
import Footer from "../components/auth/footer";
import Field from "../components/auth/field";
import { useAuth } from "../store/auth.store";

export default function Login() {
  const { login, isLoading, fallback, session } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await login(email, password);
      console.log("Login successful:", session);
      window.setTimeout(() => {
        navigate("/");
      }, 1000);
    } catch (error) {
      console.log("Login error:", error);
      console.log("Fallback error:", fallback?.error);
    }
  }

  return (
    <section className="form-panel">
      <div className="form-top">
        <span>Don't have an account?</span>
        <Link to={"/register"}>
          Create account
          <ArrowRight size={15} />
        </Link>
      </div>
      <div className="form-inner">
        <Link to="/" className="mobile-brand">
          <Brand />
        </Link>
        <div className="form-heading">
          <h1>Welcome back</h1>
          <p className="subtitle">Enter your details to access your account.</p>
        </div>
        {fallback?.message && (
          <div className="feedback success" role="status">
            <CheckCircle2 size={18} />
            <div>{fallback.message}</div>
          </div>
        )}
        {fallback?.error && (
          <div className="feedback error" role="alert">
            <X size={17} />
            <div>
              {fallback.error}
              <button className="feedback-link" onClick={() => {}}>
                Resend verification email
              </button>
            </div>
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
          <Field
            label="Password"
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
          />
          <div className="forgot-line">
            <Link to="/forgot-password">Forgot password?</Link>
          </div>
          <button className="primary-button" disabled={isLoading}>
            {isLoading ? "Signing in…" : "Sign in"} <ArrowRight size={17} />
          </button>
        </form>
        <div className="divider">
          <span>or continue with email</span>
        </div>
        <button className="google-button" onClick={() => {}}>
          <GoogleMark /> Continue with Google
        </button>
        <p className="form-legal">
          By continuing, you agree to our <a href="#terms">Terms</a> and{" "}
          <a href="#privacy">Privacy Policy</a>.
        </p>

        <div className="trust-note">
          <ShieldCheck size={15} />
          <span>Your information is protected with end-to-end security.</span>
        </div>
      </div>
      <Footer />
    </section>
  );
}
