// src/services/authService.ts
export interface StoredUser {
  email: string;
  username: string;
  passwordHash: string; // SHA-256 hex string
}

const USERS_KEY = "app_users";

function getUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) as StoredUser[] : [];
  } catch {
    return [];
  }
}

function saveUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/** Возвращает hex-строку SHA-256 для пароля */
export async function hashPassword(password: string): Promise<string> {
  const enc = new TextEncoder();
  const data = enc.encode(password);
  const digest = await crypto.subtle.digest("SHA-256", data);
  // преобразуем в hex
  const buf = new Uint8Array(digest);
  return Array.from(buf).map(b => b.toString(16).padStart(2, "0")).join("");
}

export async function findUserByEmail(email: string): Promise<StoredUser | undefined> {
  const users = getUsers();
  return users.find(u => u.email.toLowerCase() === email.toLowerCase());
}

export async function registerUser(email: string, username: string, password: string): Promise<StoredUser> {
  const users = getUsers();
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error("Пользователь с таким email уже существует");
  }
  const passwordHash = await hashPassword(password);
  const user: StoredUser = { email, username, passwordHash };
  users.push(user);
  saveUsers(users);
  return user;
}

export async function validateCredentials(email: string, password: string): Promise<StoredUser | null> {
  const user = await findUserByEmail(email);
  if (!user) return null;
  const passwordHash = await hashPassword(password);
  return passwordHash === user.passwordHash ? user : null;
}
