import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const { login, register } = useAuth();
  const [username, setUsername] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    mode === "login" ? login(username) : register(username);
  };

  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", height: "100vh", background: "#f3f4f6"
    }}>
      <form onSubmit={handleSubmit}
        style={{
          background: "white", padding: 32, borderRadius: 12,
          boxShadow: "0 0 20px rgba(0,0,0,0.05)", width: 300
        }}>
        <h2 style={{ textAlign: "center" }}>
          {mode === "login" ? "Вход" : "Регистрация"}
        </h2>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Имя пользователя"
          style={{
            width: "100%", padding: 10, borderRadius: 8,
            border: "1px solid #cbd5e1", marginBottom: 16
          }}
        />
        <button type="submit"
          style={{
            width: "100%", padding: 10, borderRadius: 8,
            border: "none", background: "#2563eb",
            color: "white", fontWeight: 600, cursor: "pointer"
          }}>
          {mode === "login" ? "Войти" : "Зарегистрироваться"}
        </button>

        <div style={{ marginTop: 16, textAlign: "center", fontSize: 14 }}>
          {mode === "login" ? (
            <>
              Нет аккаунта?{" "}
              <span style={{ color: "#2563eb", cursor: "pointer" }}
                onClick={() => setMode("register")}>
                Зарегистрироваться
              </span>
            </>
          ) : (
            <>
              Уже есть аккаунт?{" "}
              <span style={{ color: "#2563eb", cursor: "pointer" }}
                onClick={() => setMode("login")}>
                Войти
              </span>
            </>
          )}
        </div>
      </form>
    </div>
  );
}
