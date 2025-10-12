// src/components/TaskModal.tsx
import React, { useState, useEffect } from "react";
import { GanttTask } from "../services/taskService";

type Props = {
  open: boolean;
  initial?: Partial<GanttTask>; // для редактирования
  mode: "create" | "edit";
  onClose: () => void;
  onSave: (payload: { title: string; startDate: string; endDate: string; assignees: string[] }) => Promise<void> | void;
  onDelete?: () => Promise<void> | void;
};

export default function TaskModal({ open, initial, mode, onClose, onSave, onDelete }: Props) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [startDate, setStartDate] = useState(initial?.startDate ?? new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(initial?.endDate ?? new Date().toISOString().slice(0, 10));
  const [assignees, setAssignees] = useState((initial?.assignees ?? []).join(", "));
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title ?? "");
    setStartDate(initial?.startDate ?? new Date().toISOString().slice(0, 10));
    setEndDate(initial?.endDate ?? new Date().toISOString().slice(0, 10));
    setAssignees((initial?.assignees ?? []).join(", "));
    setError(null);
  }, [open, initial]);

  if (!open) return null;

  const handleSave = async () => {
    setError(null);
    if (!title.trim()) {
      setError("Введите название задачи");
      return;
    }
    if (!startDate || !endDate) {
      setError("Выберите даты");
      return;
    }
    if (new Date(startDate) > new Date(endDate)) {
      setError("Дата окончания должна быть не раньше даты начала");
      return;
    }
    const ass = assignees.split(",").map(s => s.trim()).filter(Boolean);
    await onSave({ title: title.trim(), startDate, endDate, assignees: ass });
  };

  return (
    <div style={{
      position: "fixed", left: 0, top: 0, right: 0, bottom: 0,
      background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 1200
    }}>
      <div style={{ width: 420, background: "white", borderRadius: 10, padding: 18, boxShadow: "0 10px 28px rgba(2,6,23,0.25)" }}>
        <h3 style={{ marginTop: 0 }}>{mode === "create" ? "Создать задачу" : "Редактировать задачу"}</h3>

        <div style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 13, color: "#334155", marginBottom: 6 }}>Название задачи</div>
          <input value={title} onChange={(e) => setTitle(e.target.value)} style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #e2e8f0" }} />
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, color: "#334155", marginBottom: 6 }}>Дата начала</div>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #e2e8f0" }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, color: "#334155", marginBottom: 6 }}>Дата окончания</div>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #e2e8f0" }} />
          </div>
        </div>

        <div style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 13, color: "#334155", marginBottom: 6 }}>Исполнители (через запятую)</div>
          <input value={assignees} onChange={(e) => setAssignees(e.target.value)} placeholder="ivan, maria@example.com" style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #e2e8f0" }} />
        </div>

        {error && <div style={{ color: "#b00020", marginBottom: 10 }}>{error}</div>}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          {mode === "edit" && onDelete && (
            <button onClick={onDelete} style={{ padding: "8px 12px", borderRadius: 8, background: "#ef4444", color: "white", border: "none" }}>
              Удалить
            </button>
          )}
          <button onClick={onClose} style={{ padding: "8px 12px", borderRadius: 8 }}>Отмена</button>
          <button onClick={handleSave} style={{ padding: "8px 12px", borderRadius: 8, background: "#2563eb", color: "white", border: "none" }}>
            Сохранить
          </button>
        </div>
      </div>
    </div>
  );
}
