import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/main-layout";
import Login from "./pages/login";
import { Register } from "./pages/register";
import ForgotPassword from "./pages/forgot-password";
import { VerifyEmail } from "./pages/verify-email";
import ResetPassword from "./pages/reset-password";
import Home from "./pages/home";
import { initializeSession } from "./store/auth.store";

function App() {
  useEffect(() => {
    void initializeSession();
  }, []);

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
