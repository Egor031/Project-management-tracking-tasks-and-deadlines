// src/services/projectService.ts
export interface Project {
  id: string;
  name: string;
  description?: string; // <- добавлено
  startDate?: string; // ISO YYYY-MM-DD
  createdAt: string; // ISO
  ownerEmail: string;
}


const PREFIX = "app_projects_"; // ключ в localStorage: app_projects_{email}

function keyFor(email: string) {
  return PREFIX + email.toLowerCase();
}

function readRaw(email: string): Project[] {
  try {
    const raw = localStorage.getItem(keyFor(email));
    return raw ? (JSON.parse(raw) as Project[]) : [];
  } catch {
    return [];
  }
}

function writeRaw(email: string, projects: Project[]) {
  localStorage.setItem(keyFor(email), JSON.stringify(projects));
}

function makeId() {
  return `${Date.now().toString(36)}-${Math.floor(Math.random() * 10000).toString(36)}`;
}

/** Получить все проекты для пользователя (по email) */
export function getProjectsForUser(email: string): Project[] {
  return readRaw(email);
}

/** Создать проект и вернуть его */
export function createProjectForUser(email: string, name: string, startDate?: string): Project {
  const projects = readRaw(email);
  const p: Project = {
    id: makeId(),
    name,
    startDate,
    createdAt: new Date().toISOString(),
    ownerEmail: email.toLowerCase(),
  };
  projects.unshift(p); // добавить в начало
  writeRaw(email, projects);
  return p;
}

/** Найти проект по id */
export function findProjectById(email: string, id: string): Project | undefined {
  return readRaw(email).find((p) => p.id === id);
}

/** Удалить проект */
export function deleteProjectForUser(email: string, id: string) {
  const projects = readRaw(email).filter((p) => p.id !== id);
  writeRaw(email, projects);
}