import { useState } from "react";

const API =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "/api" : "http://localhost:5000");

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const path = isRegister ? "/register" : "/login";

    try {
      const res = await fetch(`${API}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message);
        return;
      }

      onLogin(data.username);
    } catch (err) {
      setError("Cannot connect to backend server");
    }
  }

  return (
    <div className="login-box">
      <h1>College Library</h1>
      <h2>{isRegister ? "Create Account" : "Login"}</h2>
      {error && <p className="msg error">{error}</p>}

      <form onSubmit={handleSubmit} className="login-form">
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">{isRegister ? "Register" : "Login"}</button>
      </form>

      <p className="login-note">
        {isRegister ? "Already have an account?" : "New user?"}{" "}
        <button
          type="button"
          className="link-btn"
          onClick={() => {
            setIsRegister(!isRegister);
            setError("");
          }}
        >
          {isRegister ? "Login here" : "Create account"}
        </button>
      </p>

      {!isRegister && (
        <p className="hint">Default login: admin / admin123</p>
      )}
    </div>
  );
}

export default Login;
