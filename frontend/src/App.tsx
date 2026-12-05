import { useEffect, useRef } from "react";
import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/main-layout";
import Login from "./pages/login";
import { Register } from "./pages/register";
import ForgotPassword from "./pages/forgot-password";
import { VerifyEmail } from "./pages/verify-email";
import ResetPassword from "./pages/reset-password";
import Home from "./pages/home";
import { useAuth } from "./store/auth.store";

function App() {
  const { protectedRequest } = useAuth();
  const didInitializeSession = useRef(false);

  useEffect(() => {
    if (didInitializeSession.current) return;
    didInitializeSession.current = true;
    async function init() {
      try {
        await protectedRequest("/users/me", { method: "GET" });
      } catch {}
    }
    init();
  }, [protectedRequest]);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route element={<MainLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>
    </Routes>
  );
}

export default App;
