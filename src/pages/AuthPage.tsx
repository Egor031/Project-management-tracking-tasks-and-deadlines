// src/pages/AuthPage.tsx
import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const { login, register, checkEmailExists } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const validateEmail = (e: string) => e.includes("@");

  // const switchToRegisterIfNeeded = async () => {
  //   // Если пользователь вводит email, которого нет — предложим регистрацию
  //   if (!validateEmail(email)) return;
  //   const exists = await checkEmailExists(email);
  //   if (!exists) setMode("register");
  // };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setError(null);
    setInfo(null);

    if (!validateEmail(email)) {
      setError("Введите корректный email");
      return;
    }
    if (mode === "register") {
      if (!username.trim()) {
        setError("Введите имя пользователя");
        return;
      }
      if (password.length < 6) {
        setError("Пароль должен быть не менее 6 символов");
        return;
      }
      if (password !== confirm) {
        setError("Пароли не совпадают");
        return;
      }
    } else {
      if (!password) {
        setError("Введите пароль");
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === "login") {
        await login(email, password);
        // После login контекст сменит user и App отрисует TaskBoardPage
      } else {
        await register(email, username, password);
        // После регистрации автоматически залогинится
      }
    } catch (e: any) {
      setError(e?.message || "Ошибка");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      height: "100vh", background: "#f3f4f6", padding: 16
    }}>
      <form onSubmit={handleSubmit} style={{
        background: "white", padding: 28, borderRadius: 12, width: 360,
        boxShadow: "0 6px 18px rgba(15,23,42,0.08)"
      }}>
        <h2 style={{ textAlign: "center", marginBottom: 12 }}>{mode === "login" ? "Вход" : "Регистрация"}</h2>

        <label style={{ display: "block", marginBottom: 8 }}>
          <div style={{ fontSize: 13, color: "#334155", marginBottom: 6 }}>Email</div>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            // onBlur={switchToRegisterIfNeeded}
            placeholder="you@example.com"
            style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e2e8f0" }}
          />
        </label>

        {mode === "register" && (
          <label style={{ display: "block", marginBottom: 8 }}>
            <div style={{ fontSize: 13, color: "#334155", marginBottom: 6 }}>Имя пользователя</div>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Как к вам обращаться"
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e2e8f0" }}
            />
          </label>
        )}

        <label style={{ display: "block", marginBottom: 8 }}>
          <div style={{ fontSize: 13, color: "#334155", marginBottom: 6 }}>Пароль</div>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Пароль"
            type="password"
            style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e2e8f0" }}
          />
        </label>

        {mode === "register" && (
          <label style={{ display: "block", marginBottom: 8 }}>
            <div style={{ fontSize: 13, color: "#334155", marginBottom: 6 }}>Повторите пароль</div>
            <input
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Подтвердите пароль"
              type="password"
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e2e8f0" }}
            />
          </label>
        )}

        {error && <div style={{ color: "#b00020", marginBottom: 10 }}>{error}</div>}
        {info && <div style={{ color: "#064e3b", marginBottom: 10 }}>{info}</div>}

        <button type="submit" disabled={loading} style={{
          width: "100%", padding: 10, borderRadius: 8, border: "none",
          background: "#2563eb", color: "white", fontWeight: 600, cursor: "pointer"
        }}>
          {loading ? "Подождите..." : (mode === "login" ? "Войти" : "Зарегистрироваться")}
        </button>

        <div style={{ marginTop: 12, textAlign: "center", fontSize: 14 }}>
          {mode === "login" ? (
            <>
              Нет аккаунта?{" "}
              <span style={{ color: "#2563eb", cursor: "pointer" }} onClick={() => { setMode("register"); setError(null); }}>
                Зарегистрироваться
              </span>
            </>
          ) : (
            <>
              Уже есть аккаунт?{" "}
              <span style={{ color: "#2563eb", cursor: "pointer" }} onClick={() => { setMode("login"); setError(null); }}>
                Войти
              </span>
            </>
          )}
        </div>
      </form>
    </div>
  );
}
