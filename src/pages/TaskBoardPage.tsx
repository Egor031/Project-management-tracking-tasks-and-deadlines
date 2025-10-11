// src/pages/TaskBoardPage.tsx
import React from "react";
import { useAuth } from "../context/AuthContext";

// небольшой тип для примера задач
interface Task {
  id: string;
  title: string;
  deadline?: string;
  status?: "todo" | "inprogress" | "done";
}

const sampleTasks: Task[] = [
  { id: "t1", title: "Написать введение", deadline: "2025-10-20", status: "todo" },
  { id: "t2", title: "Сделать исследование", deadline: "2025-10-25", status: "inprogress" },
  { id: "t3", title: "Сдать черновик", deadline: "2025-10-30", status: "todo" },
  { id: "t4", title: "Финальная правка", deadline: "2025-11-05", status: "done" },
];

const styles: { [k: string]: React.CSSProperties } = {
  container: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    fontFamily: "Inter, Roboto, -apple-system, 'Segoe UI', Helvetica, Arial",
    background: "#fafafa",
  },
  header: {
    height: 64,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 16px",
    background: "#0b1220",
    color: "white",
    boxShadow: "0 1px 0 rgba(0,0,0,0.06)",
  },
  toolbarLeft: { display: "flex", alignItems: "center", gap: 12 },
  toolbarRight: { display: "flex", alignItems: "center", gap: 8 },
  main: { display: "flex", flex: 1, overflow: "hidden" },
  sidebar: {
    width: 320,
    minWidth: 220,
    borderRight: "1px solid #e6e9ee",
    padding: 16,
    overflowY: "auto",
    background: "white",
  },
  ganttWrap: {
    flex: 1,
    padding: 24,
    overflow: "auto",
    background: "#f3f7fb",
  },
  projectHeader: {
    marginBottom: 12,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  taskCard: { padding: 10, borderRadius: 8, border: "1px solid #e6e9ee", marginBottom: 8, background: "white" },
  placeholderGantt: {
    height: 420,
    borderRadius: 8,
    border: "2px dashed #cbd5e1",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#64748b",
    fontSize: 18,
    background: "linear-gradient(180deg, rgba(255,255,255,0.6), rgba(255,255,255,0.4))",
  },
  smallBtn: {
    padding: "6px 10px",
    borderRadius: 6,
    border: "none",
    cursor: "pointer",
  },
};

export default function TaskBoardPage() {
  const { user, logout } = useAuth();

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.toolbarLeft}>
          <strong>TaskBoard — Управление задачами</strong>
          <input
            placeholder="Поиск по задачам..."
            style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #cbd5e1" }}
          />
        </div>

        <div style={styles.toolbarRight}>
          <button style={{ ...styles.smallBtn, background: "#06b6d4", color: "white" }}>Добавить задачу</button>
          <button style={{ ...styles.smallBtn, background: "#eef2ff" }}>Фильтры</button>

          {/* Разделитель + имя пользователя и кнопка выхода */}
          <div style={{ width: 1, height: 28, background: "rgba(255,255,255,0.08)", margin: "0 8px" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 13, color: "#e6edf3" }}>{user?.username}</span>
            <button
              onClick={logout}
              style={{
                ...styles.smallBtn,
                background: "#f8fafc",
                color: "#0b1220",
                fontWeight: 600,
              }}
            >
              Выйти
            </button>
          </div>
        </div>
      </header>

      {/* Main area: sidebar + gantt */}
      <main style={styles.main}>
        <aside style={styles.sidebar}>
          <div style={styles.projectHeader}>
            <h3 style={{ margin: 0 }}>Задачи проекта</h3>
            <small>{sampleTasks.length}</small>
          </div>

          {sampleTasks.map((t) => (
            <article key={t.id} style={styles.taskCard}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <div style={{ fontWeight: 600 }}>{t.title}</div>
                <div style={{ fontSize: 12, color: "#475569" }}>{t.status}</div>
              </div>
              <div style={{ fontSize: 13, color: "#64748b" }}>Дедлайн: {t.deadline}</div>
            </article>
          ))}
        </aside>

        <section style={styles.ganttWrap}>
          <div style={{ marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ margin: 0 }}>Диаграмма Ганта</h2>
            <div style={{ fontSize: 13, color: "#475569" }}>Место для визуализации — больше пространства</div>
          </div>

          <div style={styles.placeholderGantt}>
            <div>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>Здесь будет диаграмма Ганта</div>
              <div style={{ fontSize: 13 }}>Подключите библиотеку диаграмм (например, react-gantt-chart) и отрисуйте сюда компонент.</div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
