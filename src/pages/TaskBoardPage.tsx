// src/pages/TaskBoardPage.tsx
import React, { useEffect, useRef, useState, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { Project, getProjectsForUser, createProjectForUser, deleteProjectForUser, findProjectById } from "../services/projectService";
import {
  GanttTask,
  getTasksForProject,
  createTaskForProject,
  updateTaskForProject,
  deleteTaskForProject,
  reorderTasksForProject
} from "../services/taskService";
import TaskModal from "../components/TaskModal";
import GanttChart from "../components/GanttChart";
import { DragDropContext, DropResult } from "@hello-pangea/dnd";

const styles: { [k: string]: React.CSSProperties } = {
  container: { height: "100vh", display: "flex", flexDirection: "column", fontFamily: "Inter, Roboto, -apple-system, 'Segoe UI', Helvetica, Arial", background: "#fafafa" },
  header: { height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", background: "#0b1220", color: "white", boxShadow: "0 1px 0 rgba(0,0,0,0.06)" },
  toolbarLeft: { display: "flex", alignItems: "center", gap: 12 },
  toolbarRight: { display: "flex", alignItems: "center", gap: 8 },
  searchInputWrap: { display: "flex", alignItems: "center", gap: 8 },
  searchInput: { padding: "6px 10px", borderRadius: 6, border: "1px solid #cbd5e1", width: 260, background: "white" },
  clearBtn: { padding: "6px 8px", borderRadius: 6, border: "none", cursor: "pointer", background: "#f1f5f9" },
  main: { display: "flex", flex: 1, overflow: "hidden" },
  sidebar: { width: 320, minWidth: 220, borderRight: "1px solid #e6e9ee", padding: 16, overflowY: "auto", background: "white" },
  ganttWrap: { flex: 1, padding: 24, overflow: "auto", background: "#f3f7fb", display: "flex", flexDirection: "column", gap: 12 },
  projectHeader: { marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" },
  projectCard: { padding: 10, borderRadius: 8, border: "1px solid #e6e9ee", marginBottom: 8, background: "white", cursor: "pointer" },
  projectCardActive: { boxShadow: "0 6px 18px rgba(2,6,23,0.06)", borderColor: "#c7d2fe" },
  smallBtn: { padding: "6px 10px", borderRadius: 6, border: "none", cursor: "pointer" },
};

export default function TaskBoardPage() {
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [showCreateProject, setShowCreateProject] = useState(false);

  const [pName, setPName] = useState("");
  const [pStartDate, setPStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [pError, setPError] = useState<string | null>(null);

  const [tasks, setTasks] = useState<GanttTask[]>([]);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskModalMode, setTaskModalMode] = useState<"create" | "edit">("create");
  const [editingTask, setEditingTask] = useState<GanttTask | null>(null);

  // импорт/экспорт
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // ---- поиск по проектам ----
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  // debounce 300ms
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    if (!user) return;
    const list = getProjectsForUser(user.email);
    setProjects(list);
    if (list.length > 0 && !selectedProjectId) setSelectedProjectId(list[0].id);
    if (list.length === 0) setSelectedProjectId(null);
    if (selectedProjectId) {
      const exists = list.some(p => p.id === selectedProjectId);
      if (!exists) setSelectedProjectId(list[0]?.id ?? null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // filtered projects by debounced search
  const filteredProjects = useMemo(() => {
    if (!debouncedSearch) return projects;
    const q = debouncedSearch.toLowerCase();
    return projects.filter(p => (p.name ?? "").toLowerCase().includes(q) || (p.description ?? "").toLowerCase().includes(q));
  }, [projects, debouncedSearch]);

  // if selected project is not in filtered list, pick first filtered
  useEffect(() => {
    if (!filteredProjects.length) {
      setSelectedProjectId(null);
      return;
    }
    if (selectedProjectId && filteredProjects.some(p => p.id === selectedProjectId)) return;
    setSelectedProjectId(filteredProjects[0].id);
  }, [filteredProjects, selectedProjectId]);

  useEffect(() => {
    if (!selectedProjectId) { setTasks([]); return; }
    const list = getTasksForProject(selectedProjectId);
    setTasks(list);
  }, [selectedProjectId]);

  // PROJECTS handlers
  const openCreateProject = () => { setPError(null); setPName(""); setPStartDate(new Date().toISOString().slice(0, 10)); setShowCreateProject(true); };
  const handleCreateProject = () => {
    setPError(null);
    if (!pName.trim()) { setPError("Введите название проекта"); return; }
    if (!user) { setPError("Пользователь не найден"); return; }
    const p = createProjectForUser(user.email, pName.trim(), pStartDate);
    const next = [p, ...projects];
    setProjects(next);
    setSelectedProjectId(p.id);
    setShowCreateProject(false);
    // clear search so new project is visible
    setSearch("");
  };
  const handleSelectProject = (id: string) => setSelectedProjectId(id);
  const handleDeleteProject = (id: string) => {
    if (!user) return;
    if (!window.confirm("Удалить проект?")) return;
    deleteProjectForUser(user.email, id);
    const next = projects.filter(p => p.id !== id);
    setProjects(next);
    if (selectedProjectId === id) setSelectedProjectId(next[0]?.id ?? null);
  };

  // TASKS handlers
  const openCreateTask = () => { setTaskModalMode("create"); setEditingTask(null); setShowTaskModal(true); };
  const handleSaveTask = async (payload: { title: string; startDate: string; endDate: string; assignees: string[] }) => {
    if (!selectedProjectId) return;
    if (taskModalMode === "create") {
      const t = createTaskForProject(selectedProjectId, { title: payload.title, startDate: payload.startDate, endDate: payload.endDate, assignees: payload.assignees, order: tasks.length });
      const next = [...tasks, t];
      setTasks(next);
    } else if (taskModalMode === "edit" && editingTask) {
      const updated = updateTaskForProject(selectedProjectId, editingTask.id, { title: payload.title, startDate: payload.startDate, endDate: payload.endDate, assignees: payload.assignees });
      if (updated) setTasks(prev => prev.map(p => p.id === updated.id ? updated : p));
    }
    setShowTaskModal(false);
  };
  const handleEditTask = (task: GanttTask) => { setTaskModalMode("edit"); setEditingTask(task); setShowTaskModal(true); };
  const handleDeleteTask = async () => {
    if (!selectedProjectId || !editingTask) return;
    if (!window.confirm("Удалить задачу?")) return;
    deleteTaskForProject(selectedProjectId, editingTask.id);
    setTasks(prev => prev.filter(t => t.id !== editingTask.id));
    setShowTaskModal(false);
  };
  const onTaskClick = (task: GanttTask) => handleEditTask(task);

  // reorder
  const onDragEnd = (result: DropResult) => {
    if (!result.destination || !selectedProjectId) return;
    const from = result.source.index;
    const to = result.destination.index;
    if (from === to) return;
    const next = Array.from(tasks);
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    reorderTasksForProject(selectedProjectId, next.map(t => t.id));
    setTasks(next.map((t, idx) => ({ ...t, order: idx })));
  };

  const selectedProject = projects.find(p => p.id === selectedProjectId) ?? null;

  // ----------------- EXPORT / IMPORT -----------------
  const handleExportProject = () => {
    if (!selectedProjectId || !user) {
      alert("Выберите проект для экспорта.");
      return;
    }
    const proj = findProjectById(user.email, selectedProjectId);
    if (!proj) {
      alert("Проект не найден.");
      return;
    }
    const projTasks = getTasksForProject(selectedProjectId);
    const payload = { project: proj, tasks: projTasks };
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const filename = `${proj.name.replace(/\s+/g, "_")}_${new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')}.json`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== "object" || !parsed.project || !Array.isArray(parsed.tasks)) {
        alert("Неверный формат файла. Ожидается { project, tasks }.");
        e.target.value = "";
        return;
      }
      if (!user) {
        alert("Пользователь не найден.");
        e.target.value = "";
        return;
      }
      const importProj = parsed.project as Partial<Project>;
      const newProj = createProjectForUser(user.email, importProj.name ?? "Imported project", importProj.startDate ?? undefined);
      const importedTasks = parsed.tasks as any[];
      const sorted = importedTasks.slice().sort((a,b) => {
        const ao = typeof a.order === "number" ? a.order : 0;
        const bo = typeof b.order === "number" ? b.order : 0;
        return ao - bo;
      });
      sorted.forEach((t, idx) => {
        const title = String(t.title ?? "Untitled task");
        const startDate = String(t.startDate ?? new Date().toISOString().slice(0,10));
        const endDate = String(t.endDate ?? startDate);
        const assignees = Array.isArray(t.assignees) ? t.assignees.map((x: any) => String(x)) : (typeof t.assignees === "string" ? t.assignees.split(",").map((s: string) => s.trim()).filter(Boolean) : []);
        createTaskForProject(newProj.id, { title, startDate, endDate, assignees, order: idx });
      });
      const updated = getProjectsForUser(user.email);
      setProjects(updated);
      setSelectedProjectId(newProj.id);
      alert(`Проект "${newProj.name}" успешно импортирован.`);
    } catch (err: any) {
      console.error(err);
      alert("Ошибка при импорте файла: " + (err?.message ?? String(err)));
    } finally {
      if (e.target) e.target.value = "";
    }
  };

  // -----------------------------------------------------

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.toolbarLeft}>
          <strong>TaskBoard — Управление проектами</strong>

          <div style={styles.searchInputWrap}>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по проектам..."
              style={styles.searchInput}
            />
            {search ? (
              <button onClick={() => setSearch("")} title="Очистить" style={styles.clearBtn}>✕</button>
            ) : null}
            <div style={{ color: "#cbd5e1", fontSize: 13 }}>{filteredProjects.length} / {projects.length}</div>
          </div>
        </div>

        <div style={styles.toolbarRight}>
          <button onClick={openCreateProject} style={{ ...styles.smallBtn, background: "#06b6d4", color: "white" }}>Добавить проект</button>
          <button style={{ ...styles.smallBtn, background: "#eef2ff" }}>Фильтры</button>

          {selectedProject && (
            <>
              <button onClick={openCreateTask} style={{ ...styles.smallBtn, background: "#10b981", color: "white", marginLeft: 8 }}>Добавить задачу</button>
              <button onClick={handleExportProject} style={{ ...styles.smallBtn, background: "#2563eb", color: "white", marginLeft: 8 }}>Экспорт проекта</button>
            </>
          )}

          <button onClick={handleImportClick} style={{ ...styles.smallBtn, background: "#f3f4f6", marginLeft: 8 }}>Импорт проекта</button>

          <div style={{ width: 1, height: 28, background: "rgba(255,255,255,0.08)", margin: "0 8px" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 13, color: "#e6edf3" }}>{user?.username}</span>
            <button onClick={logout} style={{ ...styles.smallBtn, background: "#f8fafc", color: "#0b1220", fontWeight: 600 }}>Выйти</button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main style={styles.main}>
        <aside style={styles.sidebar}>
          <div style={styles.projectHeader}>
            <h3 style={{ margin: 0 }}>Проекты</h3>
            <small>{filteredProjects.length}</small>
          </div>

          {filteredProjects.length === 0 && <div style={{ color: "#64748b", marginTop: 8 }}>Проекты не найдены — измените поисковый запрос или создайте новый проект.</div>}

          {filteredProjects.map(p => {
            const active = p.id === selectedProjectId;
            return (
              <div key={p.id} onClick={() => handleSelectProject(p.id)} style={{ ...(styles.projectCard), ...(active ? styles.projectCardActive : {}) }} title={p.startDate ?? undefined}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <small style={{ color: "#475569", fontSize: 12 }}>{p.startDate ?? "-"}</small>
                    <button onClick={(e) => { e.stopPropagation(); handleDeleteProject(p.id); }} style={{ border: "none", background: "transparent", color: "#ef4444", cursor: "pointer" }}>✕</button>
                  </div>
                </div>
              </div>
            );
          })}
        </aside>

        <section style={styles.ganttWrap}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ margin: 0 }}>Диаграмма Ганта {selectedProject ? `— ${selectedProject.name}` : ""}</h2>
            <div style={{ fontSize: 13, color: "#475569" }}>{selectedProject ? `Старт: ${selectedProject.startDate ?? "не указан"}` : "Выберите проект"}</div>
          </div>

          {!selectedProject && <div style={{ padding: 24, borderRadius: 8, background: "white" }}>Выберите проект слева или создайте новый.</div>}

          {selectedProject && (
            <DragDropContext onDragEnd={onDragEnd}>
              <GanttChart tasks={tasks} onTaskClick={onTaskClick} droppableId="gantt-tasks" />
            </DragDropContext>
          )}
        </section>
      </main>

      {/* Create project modal */}
      {showCreateProject && (
        <div style={{ position: "fixed", left: 0, top: 0, right: 0, bottom: 0, background: "rgba(2,6,23,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 900 }}>
          <div style={{ width: 380, background: "white", padding: 16, borderRadius: 10 }}>
            <h3 style={{ marginTop: 0 }}>Создать проект</h3>
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 13, color: "#334155", marginBottom: 6 }}>Название проекта</div>
              <input value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Например: Курсовая по САПР" style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #e2e8f0" }} />
            </div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 13, color: "#334155", marginBottom: 6 }}>Дата начала</div>
              <input type="date" value={pStartDate} onChange={(e) => setPStartDate(e.target.value)} style={{ padding: 8, borderRadius: 8, border: "1px solid #e2e8f0" }} />
            </div>
            {pError && <div style={{ color: "#b00020", marginBottom: 8 }}>{pError}</div>}
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button onClick={() => setShowCreateProject(false)} style={{ padding: "8px 12px", borderRadius: 8 }}>Отмена</button>
              <button onClick={handleCreateProject} style={{ padding: "8px 12px", borderRadius: 8, background: "#2563eb", color: "white", border: "none" }}>Создать</button>
            </div>
          </div>
        </div>
      )}

      {/* Task modal */}
      <TaskModal
        open={showTaskModal}
        mode={taskModalMode}
        initial={editingTask ?? undefined}
        onClose={() => setShowTaskModal(false)}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
      />

      {/* Hidden file input for import */}
      <input ref={fileInputRef} type="file" accept=".json,application/json" style={{ display: "none" }} onChange={handleImportFile} />
    </div>
  );
}
