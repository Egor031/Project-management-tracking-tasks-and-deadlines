// src/App.tsx
import React from "react";
import { useAuth } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import TaskBoardPage from "./pages/TaskBoardPage";

export default function App() {
  const { user } = useAuth();

  if (!user) return <AuthPage />;

  return <TaskBoardPage />;
}
