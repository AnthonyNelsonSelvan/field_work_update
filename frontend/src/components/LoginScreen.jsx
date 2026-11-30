export default function LoginScreen({
  error,
  username,
  password,
  showPassword,
  busy,
  installPrompt,
  onUsernameChange,
  onPasswordChange,
  onTogglePassword,
  onSubmit,
  onInstall,
}) {
  return (
    <main className="login-wrap">
      <form className="login card" onSubmit={onSubmit}>
        <div className="brandmark">FD</div>
        <p className="eyebrow">OCELLUS · FIELD TEAM</p>
        <h1>Sign in to Field Desk</h1>
        <p className="muted">
          Use your work account to view assigned jobs and service reports.
        </p>

        {error && <div className="error" role="alert">{error}</div>}

        <label htmlFor="login-name">Username</label>
        <input
          id="login-name"
          name="username"
          autoComplete="username"
          value={username}
          onChange={(event) => onUsernameChange(event.target.value)}
          required
          autoFocus
        />

        <label htmlFor="login-password">Password</label>
        <div className="password-field">
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
            required
          />
          <button
            type="button"
            className="password-toggle"
            onClick={onTogglePassword}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <button className="primary full" type="submit" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>

        {installPrompt && (
          <button
            className="secondary full login-install"
            type="button"
            onClick={onInstall}
          >
            Install Field Desk
          </button>
        )}

        <p className="login-footnote">
          Your Field Desk account is managed by your administrator.
        </p>
      </form>
    </main>
  );
}
