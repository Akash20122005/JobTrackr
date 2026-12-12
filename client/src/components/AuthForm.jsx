import { useState } from "react";

export default function AuthForm({ onSubmit }) {
  const [isRegister, setIsRegister] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSubmit({ email, password }, isRegister);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="space-y-5" onSubmit={submit}>
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">JobTrackr</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950">
          {isRegister ? "Create your account" : "Welcome back"}
        </h1>
      </div>
      <label className="block text-sm font-medium">
        Email
        <input
          required
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="field mt-1"
        />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input
          required
          minLength={8}
          type="password"
          autoComplete={isRegister ? "new-password" : "current-password"}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="field mt-1"
        />
      </label>
      {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
      <button className="button-primary w-full" disabled={busy}>
        {busy ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
      </button>
      <button
        type="button"
        className="w-full text-sm text-slate-600 hover:text-slate-950"
        onClick={() => {
          setIsRegister((value) => !value);
          setError("");
        }}
      >
        {isRegister ? "Already registered? Sign in" : "New to JobTrackr? Create an account"}
      </button>
    </form>
  );
}
