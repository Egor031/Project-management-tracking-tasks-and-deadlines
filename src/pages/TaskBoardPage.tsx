// src/pages/TaskBoardPage.tsx
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Project, getProjectsForUser, createProjectForUser, deleteProjectForUser } from "../services/projectService";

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
  projectCard: {
    padding: 10,
    borderRadius: 8,
    border: "1px solid #e6e9ee",
    marginBottom: 8,
    background: "white",
    cursor: "pointer",
  },
  projectCardActive: {
    boxShadow: "0 6px 18px rgba(2,6,23,0.06)",
    borderColor: "#c7d2fe",
  },
  placeholderGantt: {
    minHeight: 200,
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
  modalBackdrop: {
    position: "fixed" as const,
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    background: "rgba(2,6,23,0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  modalBody: {
    width: 380,
    background: "white",
    padding: 20,
    borderRadius: 10,
    boxShadow: "0 10px 30px rgba(2,6,23,0.2)",
  },
};

export default function TaskBoardPage() {
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  // поля формы создания
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState<string>(() => {
    const d = new Date();
    // yyyy-mm-dd
    return d.toISOString().slice(0, 10);
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const list = getProjectsForUser(user.email);
    setProjects(list);
    if (list.length > 0 && !selectedProjectId) {
      setSelectedProjectId(list[0].id);
    } else if (list.length === 0) {
      setSelectedProjectId(null);
    } else {
      // если selectedProjectId уже установлен — убедимся, что он есть
      if (selectedProjectId) {
        const exists = list.some((p) => p.id === selectedProjectId);
        if (!exists) setSelectedProjectId(list[0]?.id ?? null);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const openCreate = () => {
    setError(null);
    setName("");
    setStartDate(new Date().toISOString().slice(0, 10));
    setShowCreate(true);
  };

  const handleCreate = () => {
    setError(null);
    if (!name.trim()) {
      setError("Введите название проекта");
      return;
    }
    if (!user) {
      setError("Пользователь не найден");
      return;
    }
    const p = createProjectForUser(user.email, name.trim(), startDate || undefined);
    const next = [p, ...projects];
    setProjects(next);
    setSelectedProjectId(p.id);
    setShowCreate(false);
  };

  const handleSelect = (id: string) => {
    setSelectedProjectId(id);
  };

  const handleDelete = (id: string) => {
    if (!user) return;
    if (!confirm("Удалить проект?")) return;
    deleteProjectForUser(user.email, id);
    const next = projects.filter((p) => p.id !== id);
    setProjects(next);
    if (selectedProjectId === id) {
      setSelectedProjectId(next[0]?.id ?? null);
    }
  };

  const selectedProject = projects.find((p) => p.id === selectedProjectId) ?? null;

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.toolbarLeft}>
          <strong>TaskBoard — Управление проектами</strong>
          <input
            placeholder="Поиск по проектам..."
            style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #cbd5e1" }}
          />
        </div>

        <div style={styles.toolbarRight}>
          <button onClick={openCreate} style={{ ...styles.smallBtn, background: "#06b6d4", color: "white" }}>
            Добавить проект
          </button>
          <button style={{ ...styles.smallBtn, background: "#eef2ff" }}>Фильтры</button>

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

      {/* Main area */}
      <main style={styles.main}>
        {/* Sidebar: проекты */}
        <aside style={styles.sidebar}>
          <div style={styles.projectHeader}>
            <h3 style={{ margin: 0 }}>Проекты</h3>
            <small>{projects.length}</small>
          </div>

          {projects.length === 0 && (
            <div style={{ color: "#64748b", marginTop: 8 }}>
              У вас пока нет проектов — создайте новый.
            </div>
          )}

          {projects.map((p) => {
            const active = p.id === selectedProjectId;
            return (
              <div
                key={p.id}
                onClick={() => handleSelect(p.id)}
                style={{
                  ...styles.projectCard,
                  ...(active ? styles.projectCardActive : {}),
                }}
                title={p.startDate ? `Начало: ${p.startDate}` : undefined}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <small style={{ color: "#475569", fontSize: 12 }}>{p.startDate ?? "-"}</small>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(p.id);
                      }}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "#ef4444",
                        cursor: "pointer",
                      }}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </aside>

        {/* Gantt area: заглушка, зависит от выбранного проекта */}
        <section style={styles.ganttWrap}>
          <div style={{ marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ margin: 0 }}>
              Диаграмма Ганта {selectedProject ? `— ${selectedProject.name}` : ""}
            </h2>
            <div style={{ fontSize: 13, color: "#475569" }}>
              {selectedProject ? `Проект старт: ${selectedProject.startDate ?? "не указан"}` : "Выберите проект слева"}
            </div>
          </div>

          <div style={styles.placeholderGantt}>
            {selectedProject ? (
              <div style={{ textAlign: "center" }}>
                <div style={{ fontWeight: 700, marginBottom: 6 }}>Диаграмма Ганта для проекта</div>
                <div style={{ fontSize: 18 }}>{selectedProject.name}</div>
                <div style={{ marginTop: 8, fontSize: 13, color: "#475569" }}>
                  Здесь позже будет отображаться график задач проекта.
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", color: "#64748b" }}>
                Выберите проект, чтобы увидеть его диаграмму Ганта.
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Modal: создать проект */}
      {showCreate && (
        <div style={styles.modalBackdrop}>
          <div style={styles.modalBody}>
            <h3 style={{ marginTop: 0 }}>Создать проект</h3>

            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 13, color: "#334155", marginBottom: 6 }}>Название проекта</div>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Например: Курсовая по САПР"
                style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #e2e8f0" }}
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 13, color: "#334155", marginBottom: 6 }}>Дата начала</div>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                style={{ padding: 8, borderRadius: 8, border: "1px solid #e2e8f0" }}
              />
            </div>

            {error && <div style={{ color: "#b00020", marginBottom: 8 }}>{error}</div>}

            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button onClick={() => setShowCreate(false)} style={{ padding: "8px 12px", borderRadius: 8 }}>
                Отмена
              </button>
              <button onClick={handleCreate} style={{ padding: "8px 12px", borderRadius: 8, background: "#2563eb", color: "white", border: "none" }}>
                Создать
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
