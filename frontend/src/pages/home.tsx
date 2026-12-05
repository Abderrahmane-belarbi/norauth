import { useEffect } from "react";
import { useAuth } from "../store/auth.store";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const { protectedRequest, fallback, isLoading, session } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    async function init() {
      try {
        await protectedRequest("/users/me", {
          method: "GET",
          credentials: "include",
        });
      } catch {
        console.log("fallback?.error:", fallback?.error);
      }
    }
    init();
  }, []);
  useEffect(() => {
    if (session?.status === "unauthenticated") {
      navigate("/login");
    }
  }, [session?.status]);
  return (
    <div>
      <h1>User Profile</h1>
      {isLoading && <p>Loading...</p>}
      {fallback?.error && <p>Error: {fallback.error}</p>}
      {session?.status === "authenticated" && session.user && (
        <div>
          <h2>{session.user.name}</h2>
          <p>{session.user.email}</p>
        </div>
      )}
    </div>
  );
}
