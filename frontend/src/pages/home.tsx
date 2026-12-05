import { BadgeCheck, LogOut, Mail, ShieldCheck, UserRound } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Brand } from "../components/brand";
import { useAuth } from "../store/auth.store";

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function Home() {
  const protectedRequest = useAuth((state) => state.protectedRequest);
  const session = useAuth((state) => state.session);
  const fallback = useAuth((state) => state.fallback);
  const isLoading = useAuth((state) => state.isLoading);
  const logout = useAuth((state) => state.logout);
  const navigate = useNavigate();
  const didLoadProfile = useRef(false);
  const user = session?.status === "authenticated" ? session.user : null;

  useEffect(() => {
    if (didLoadProfile.current) return;
    didLoadProfile.current = true;
    void protectedRequest("/users/me", { method: "GET" }).catch(() => {});
  }, [protectedRequest]);

  useEffect(() => {
    if (session?.status === "unauthenticated") {
      navigate("/login", { replace: true });
    }
    console.log("session:", session);
  }, [navigate, session?.status]);

  async function handleLogout() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      // The store exposes the error in fallback while keeping the page usable.
    }
  }

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <div className="min-h-dvh bg-[#f5f7f4] text-[#202724]">
      <main className="min-w-0">
        <header className="flex h-19 items-center justify-between border-b border-[#e8ece8] bg-white px-5 sm:px-8 lg:px-10">
          <Link to="/" className="lg:hidden" aria-label="Norauth home">
            <Brand className="text-[18px]" />
          </Link>
          <div className="hidden text-xs font-medium text-[#849087] lg:block">
            Account <span className="px-2 text-[#c1c8c2]">/</span>
            <span className="text-[#36453b]">Profile</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            {user && (
              <div className="hidden text-right sm:block">
                <p className="m-0 text-xs font-semibold text-[#344139]">
                  {user.name}
                </p>
                <p className="m-0 mt-0.5 text-[11px] text-[#89938c]">
                  Personal account
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoading}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#e4e9e5] bg-white px-3.5 text-xs font-semibold text-[#536158] transition hover:border-[#cbd6cd] hover:bg-[#f8faf8] disabled:cursor-wait disabled:opacity-60"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline text-xs">Sign out</span>
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-280 px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
          <div className="mb-8">
            <p className="mb-2 text-[10px] font-bold tracking-[1.7px] text-[#76907d]">
              YOUR ACCOUNT
            </p>
            <h1 className="m-0 text-[30px] font-semibold tracking-[-1.1px] text-[#202a24] sm:text-[34px]">
              Profile overview
            </h1>
            <p className="mb-0 mt-2 max-w-xl text-sm leading-6 text-[#7d8880]">
              Your personal details and account status, all in one place.
            </p>
          </div>

          {fallback?.error && (
            <div
              className="mb-6 rounded-xl border border-[#f0ded9] bg-[#fff5f2] px-4 py-3 text-sm text-[#a84e44]"
              role="alert"
            >
              {fallback.error}
            </div>
          )}

          {isLoading && !user ? (
            <div className="space-y-5" aria-label="Loading profile">
              <div className="h-48 animate-pulse rounded-3xl bg-[#e8ede8]" />
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(250px,0.8fr)]">
                <div className="h-72 animate-pulse rounded-3xl bg-white" />
                <div className="h-72 animate-pulse rounded-3xl bg-white" />
              </div>
            </div>
          ) : user ? (
            <>
              <section className="relative overflow-hidden rounded-3xl bg-[#263a30] px-6 py-7 text-white shadow-[0_18px_50px_rgba(36,57,45,0.10)] sm:px-8 sm:py-9">
                <div className="pointer-events-none absolute -right-14 -top-32 h-80 w-80 rounded-full border border-white/10 shadow-[0_0_0_42px_rgba(255,255,255,0.025),0_0_0_84px_rgba(255,255,255,0.025)]" />
                <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
                  <div className="grid h-19 w-19 flex-none place-items-center overflow-hidden rounded-[23px] border border-white/15 bg-white/10 text-2xl font-semibold text-[#e7f0e8]">
                    {user.picture ? (
                      <img
                        src={user.picture}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      initials(user.name)
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="mb-2 text-[10px] font-bold tracking-[1.5px] text-[#afc1b4]">
                      PERSONAL ACCOUNT
                    </p>
                    <h2 className="m-0 truncate text-[25px] font-semibold tracking-[-0.7px] sm:text-[29px]">
                      {user.name}
                    </h2>
                    <p className="mb-0 mt-1.5 truncate text-sm text-[#c1cec4]">
                      {user.email}
                    </p>
                  </div>
                  <div
                    className={`inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold ${
                      user.emailVerified
                        ? "border-[#b9d6bd]/20 bg-[#b9d6bd]/10 text-[#d6ead8]"
                        : "border-[#e9d6ad]/20 bg-[#e9d6ad]/10 text-[#f0dfbd]"
                    }`}
                  >
                    <BadgeCheck size={15} />
                    {user.emailVerified
                      ? "Email verified"
                      : "Email not verified"}
                  </div>
                </div>
              </section>

              <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(270px,0.85fr)]">
                <section className="rounded-3xl border border-[#e8ece8] bg-white p-6 shadow-[0_5px_22px_rgba(35,48,39,0.025)] sm:p-7">
                  <div className="mb-6 flex items-start gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#eef3ef] text-[#557761]">
                      <UserRound size={18} />
                    </div>
                    <div>
                      <h3 className="m-0 text-[15px] font-semibold text-[#29352e]">
                        Personal details
                      </h3>
                      <p className="mb-0 mt-1 text-xs text-[#89938c]">
                        Information associated with your account.
                      </p>
                    </div>
                  </div>
                  <div className="divide-y divide-[#edf0ed]">
                    <Detail label="Full name" value={user.name} />
                    <Detail
                      label="Email address"
                      value={user.email}
                      icon={<Mail size={15} />}
                    />
                    <Detail
                      label="Account type"
                      value={
                        user.role === "ADMIN"
                          ? "Administrator"
                          : "Standard account"
                      }
                    />
                    <Detail
                      label="Member since"
                      value={joinedDate ?? "Account active"}
                    />
                  </div>
                </section>

                <section className="rounded-3xl border border-[#e8ece8] bg-white p-6 shadow-[0_5px_22px_rgba(35,48,39,0.025)] sm:p-7">
                  <div className="mb-6 flex items-start gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#eef3ef] text-[#557761]">
                      <ShieldCheck size={18} />
                    </div>
                    <div>
                      <h3 className="m-0 text-[15px] font-semibold text-[#29352e]">
                        Account security
                      </h3>
                      <p className="mb-0 mt-1 text-xs text-[#89938c]">
                        A quick look at your sign-in status.
                      </p>
                    </div>
                  </div>
                  <button
                    className="w-full rounded-2xl bg-[#f7f9f7] p-4"
                    onClick={() =>
                      navigate("/verify-email", {
                        state: { email: user.email },
                      })
                    }
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 place-items-center rounded-xl bg-white text-[#65816d] shadow-sm">
                          <Mail size={16} />
                        </div>
                        <div className="flex flex-col items-start">
                          <p className="m-0 text-xs font-semibold text-[#3a473f]">
                            Email verification
                          </p>
                          <p className="m-0 mt-1 text-[11px] text-[#879189]">
                            {user.emailVerified
                              ? "Your email is confirmed"
                              : "Please verify your email"}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`h-2 w-2 flex-none rounded-full ${user.emailVerified ? "bg-[#69a276]" : "bg-[#d9aa5d]"}`}
                      />
                    </div>
                  </button>
                  <p className="mb-0 mt-5 text-xs leading-5 text-[#8a948d]">
                    For your security, sign out when using a shared device.
                  </p>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoading}
                    className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#e5eae6] bg-white text-xs font-semibold text-[#536158] transition hover:bg-[#f7f9f7] disabled:cursor-wait disabled:opacity-60 sm:hidden"
                  >
                    <LogOut size={15} /> Sign out
                  </button>
                </section>
              </div>
            </>
          ) : !isLoading ? (
            <section className="rounded-3xl border border-[#e8ece8] bg-white p-8 text-center">
              <p className="m-0 text-sm text-[#77827a]">
                We couldn’t load your profile.
              </p>
              <button
                type="button"
                onClick={() =>
                  void protectedRequest("/users/me", { method: "GET" }).catch(
                    () => {},
                  )
                }
                className="mt-4 rounded-xl bg-[#263a30] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#344c3e]"
              >
                Try again
              </button>
            </section>
          ) : null}
        </div>
      </main>
    </div>
  );
}

function Detail({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: ReactNode;
}) {
  return (
    <div className="flex min-h-14.75 items-center justify-between gap-4 py-3">
      <span className="text-xs text-[#879189]">{label}</span>
      <span className="flex min-w-0 items-center gap-2 text-right text-xs font-semibold text-[#38453d]">
        {icon}
        <span className="truncate">{value}</span>
      </span>
    </div>
  );
}
