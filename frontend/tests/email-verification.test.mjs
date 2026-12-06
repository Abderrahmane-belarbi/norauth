import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import {
  getCooldownSeconds,
  getRemainingSeconds,
  readCooldownDeadline,
  saveCooldownDeadline,
} from "../src/lib/utils/auth.utils.ts";

// Use the app's existing bundler to load its TypeScript and Vite environment.
const bundle = await build({
  configFile: false,
  envDir: false,
  logLevel: "silent",
  define: {
    "import.meta.env.VITE_API_URL": JSON.stringify("https://auth.example.test"),
  },
  build: {
    lib: {
      entry: fileURLToPath(new URL("../src/store/auth.store.ts", import.meta.url)),
      formats: ["es"],
    },
    write: false,
    minify: false,
    target: "es2023",
  },
});
const { output } = Array.isArray(bundle) ? bundle[0] : bundle;
const entry = output.find((item) => item.type === "chunk" && item.isEntry);
const { useAuth } = await import(
  `data:text/javascript;base64,${Buffer.from(entry.code).toString("base64")}`
);

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function withStorage(t, storage) {
  const previousWindow = globalThis.window;
  globalThis.window = { sessionStorage: storage };
  t.after(() => {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  });
}

test("cooldown configuration rejects invalid values", () => {
  assert.equal(getCooldownSeconds("45"), 45);
  for (const value of [undefined, "invalid", "0", "-1", "Infinity"]) {
    assert.equal(getCooldownSeconds(value), 60);
  }
});

test("countdown uses elapsed time rather than the number of timer callbacks", () => {
  const deadline = 61_000;
  assert.equal(getRemainingSeconds(deadline, 1_000), 60);
  assert.equal(getRemainingSeconds(deadline, 31_500), 30);
  assert.equal(getRemainingSeconds(deadline, 90_000), 0);
  assert.equal(getRemainingSeconds(Number.NaN, 1_000), 0);
});

test("saved cooldown survives rereading under one shared verification key", (t) => {
  const values = new Map();
  withStorage(t, {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  });
  const deadline = saveCooldownDeadline("test", 60, 1_000);
  assert.equal(readCooldownDeadline("test"), deadline);
  assert.deepEqual([...values.keys()], ["test"]);
  assert.equal(getRemainingSeconds(readCooldownDeadline("test"), 11_000), 50);
});

test("malformed browser timestamps cannot create a broken countdown", (t) => {
  let storedValue;
  withStorage(t, { getItem: () => storedValue });
  for (const value of [null, "NaN", "Infinity", "invalid", "-1"]) {
    storedValue = value;
    assert.equal(readCooldownDeadline("test"), 0);
  }
});

test("blocked storage still returns a usable in-memory deadline", (t) => {
  withStorage(t, {
    getItem: () => { throw new Error("Storage blocked"); },
    setItem: () => { throw new Error("Storage blocked"); },
  });
  assert.equal(readCooldownDeadline("test"), 0);
  assert.equal(saveCooldownDeadline("test", 60, 1_000), 61_000);
});

test("a 429 preserves both its message and retry time", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    jsonResponse({ message: "Please wait", retryAfterSeconds: 37 }, 429),
  );
  await assert.rejects(useAuth.getState().resendVerificationEmail("student@example.com"), {
    name: "Error",
    message: "Please wait",
    cause: { retryAfterSeconds: 37 },
  });



});

test("resend returns its cooldown without changing the session", async (t) => {
  let finishRequest;
  t.mock.method(globalThis, "fetch", (url, options) => {
    assert.equal(url, "https://auth.example.test/auth/resend-verification-email");
    assert.equal(options.method, "POST");
    assert.deepEqual(JSON.parse(options.body), { email: "student@example.com" });
    return new Promise((resolve) => { finishRequest = resolve; });
  });
  const session = useAuth.getState().session;
  const pending = useAuth.getState().resendVerificationEmail(" student@example.com ");


  assert.equal(useAuth.getState().session, session);
  finishRequest(jsonResponse({ message: "Email sent", retryAfterSeconds: 55 }));
  assert.deepEqual(await pending, { message: "Email sent", retryAfterSeconds: 55 });


});

test("delivery failures can retain the server's cooldown", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    jsonResponse({ message: "Delivery failed", retryAfterSeconds: 18 }, 503),
  );
  await assert.rejects(useAuth.getState().resendVerificationEmail("student@example.com"), {
    name: "Error",
    message: "Delivery failed",
    cause: { retryAfterSeconds: 18 },
  });

});

test("verification submits the token and returns the server message", async (t) => {
  let requests = 0;
  let finishRequest;
  t.mock.method(globalThis, "fetch", (url, options) => {
    if (url.endsWith("/users/me")) return Promise.resolve(jsonResponse({}, 403));
    requests++;
    assert.equal(url, "https://auth.example.test/auth/verify-email");
    assert.deepEqual(JSON.parse(options.body), { token: "verification-token" });
    return new Promise((resolve) => { finishRequest = resolve; });
  });
  const first = useAuth.getState().verifyEmail("verification-token");
  assert.equal(requests, 1);
  finishRequest(jsonResponse({ message: "Email verified" }));
  assert.equal(await first, "Email verified");

});

test("rejected verification never becomes success and can be retried", async (t) => {
  let requests = 0;
  t.mock.method(globalThis, "fetch", async () => {
    requests++;
    return requests === 1
      ? jsonResponse({ message: "Verification link expired" }, 400)
      : jsonResponse({ message: "Email verified" });
  });
  await assert.rejects(useAuth.getState().verifyEmail("expired-token"), {
    name: "Error",
    message: "Verification link expired",
  });

  assert.equal(await useAuth.getState().verifyEmail("expired-token"), "Email verified");
  assert.equal(requests, 2);
});

test("network failures reach the caller", async (t) => {
  t.mock.method(globalThis, "fetch", async () => { throw new Error("Network unavailable"); });
  await assert.rejects(useAuth.getState().resendVerificationEmail("student@example.com"), {
    message: "Network unavailable",
  });


});

test("non-JSON API failures receive a useful error message", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response("Gateway unavailable", { status: 502 }));
  await assert.rejects(useAuth.getState().verifyEmail("gateway-token"), {
    name: "Error",
    message: "Could not verify your email. Please try again.",
  });

});

test("login publishes the session and returns its message", async (t) => {
  const user = { id: "user-1", name: "Test User" };
  t.mock.method(globalThis, "fetch", async () => jsonResponse({ user, message: "Signed in" }));
  const pending = useAuth.getState().login("test@example.com", "password");
  assert.equal(useAuth.getState().session.status, "authenticating");
  assert.equal(await pending, "Signed in");
  assert.deepEqual(useAuth.getState().session, { status: "authenticated", user });
});

test("failed login clears the pending session and propagates the failure", async (t) => {
  t.mock.method(globalThis, "fetch", async () => { throw new Error("Offline"); });
  await assert.rejects(useAuth.getState().login("test@example.com", "password"), { message: "Offline" });
  assert.equal(useAuth.getState().session.status, "unauthenticated");
});

test("overlapping forms receive their own results", async (t) => {
  let finishRegistration;
  t.mock.method(globalThis, "fetch", async (url) => {
    if (url.endsWith("/register")) return new Promise(resolve => { finishRegistration = resolve; });
    return jsonResponse({ message: "Recovery unavailable" }, 503);
  });
  const pending = useAuth.getState().register("Test User", "test@example.com", "password");
  await assert.rejects(useAuth.getState().forgetPassword("test@example.com"), { message: "Recovery unavailable" });
  finishRegistration(jsonResponse({ message: "Account created" }, 201));
  assert.equal(await pending, "Account created");
});
