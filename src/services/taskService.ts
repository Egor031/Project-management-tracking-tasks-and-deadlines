// src/services/taskService.ts
export interface GanttTask {
  id: string;
  title: string;
  startDate: string; // yyyy-MM-dd (ISO date part)
  endDate: string;   // yyyy-MM-dd
  assignees?: string[]; // list of names/emails
  order?: number; // для вертикальной сортировки
  createdAt: string;
  updatedAt?: string;
}

const PREFIX = "app_tasks_";

function keyFor(projectId: string) {
  return PREFIX + projectId;
}

function readRaw(projectId: string): GanttTask[] {
  try {
    const raw = localStorage.getItem(keyFor(projectId));
    return raw ? (JSON.parse(raw) as GanttTask[]) : [];
  } catch {
    return [];
  }
}

function writeRaw(projectId: string, tasks: GanttTask[]) {
  localStorage.setItem(keyFor(projectId), JSON.stringify(tasks));
}

function makeId() {
  return `${Date.now().toString(36)}-${Math.floor(Math.random() * 10000).toString(36)}`;
}

export function getTasksForProject(projectId: string): GanttTask[] {
  const list = readRaw(projectId);
  // sort by order (or createdAt fallback)
  return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.createdAt.localeCompare(b.createdAt));
}

export function createTaskForProject(projectId: string, payload: Omit<GanttTask, "id" | "createdAt" | "updatedAt">): GanttTask {
  const tasks = readRaw(projectId);
  const id = makeId();
  const now = new Date().toISOString();
  const order = tasks.length > 0 ? Math.max(...tasks.map(t => (t.order ?? 0))) + 1 : 0;
  const task: GanttTask = { id, createdAt: now, updatedAt: now, order, ...payload };
  tasks.push(task);
  writeRaw(projectId, tasks);
  return task;
}

export function updateTaskForProject(projectId: string, id: string, changes: Partial<GanttTask>): GanttTask | null {
  const tasks = readRaw(projectId);
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return null;
  const task = { ...tasks[idx], ...changes, updatedAt: new Date().toISOString() };
  tasks[idx] = task;
  writeRaw(projectId, tasks);
  return task;
}

export function deleteTaskForProject(projectId: string, id: string) {
  const tasks = readRaw(projectId).filter(t => t.id !== id);
  writeRaw(projectId, tasks);
}

export function reorderTasksForProject(projectId: string, orderedIds: string[]) {
  const tasks = readRaw(projectId);
  const map = new Map(tasks.map(t => [t.id, t]));
  const reordered: GanttTask[] = [];
  orderedIds.forEach((id, idx) => {
    const t = map.get(id);
    if (t) {
      t.order = idx;
      reordered.push(t);
    }
  });
  // include tasks not listed (fallback)
  tasks.forEach(t => {
    if (!orderedIds.includes(t.id)) {
      t.order = reordered.length;
      reordered.push(t);
    }
  });
  writeRaw(projectId, reordered);
  return reordered;
}
