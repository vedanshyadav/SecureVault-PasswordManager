import { encrypt, decrypt, hashPassword, verifyPassword } from './crypto';

export interface VaultItem {
  id: string;
  title: string;
  username: string;
  password: string;
  url: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

const USERS_KEY = 'vault_users';
const ITEMS_KEY = 'vault_items';
const SESSION_KEY = 'vault_session';

export function getUsers(): User[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
}

function saveUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function registerUser(email: string, password: string): { success: boolean; error?: string } {
  const users = getUsers();

  if (users.find(u => u.email === email)) {
    return { success: false, error: 'Email already exists' };
  }

  const newUser: User = {
    id: crypto.randomUUID(),
    email,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  saveUsers(users);

  return { success: true };
}

export function loginUser(email: string, password: string): { success: boolean; user?: User; error?: string } {
  const users = getUsers();
  const user = users.find(u => u.email === email);

  if (!user) {
    return { success: false, error: 'Invalid email or password' };
  }

  if (!verifyPassword(password, user.passwordHash)) {
    return { success: false, error: 'Invalid email or password' };
  }

  const session = {
    userId: user.id,
    email: user.email,
    masterPassword: password
  };

  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));

  return { success: true, user };
}

export function logoutUser(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

export function getSession(): { userId: string; email: string; masterPassword: string } | null {
  if (typeof window === 'undefined') return null;
  const data = sessionStorage.getItem(SESSION_KEY);
  return data ? JSON.parse(data) : null;
}

export function isAuthenticated(): boolean {
  return getSession() !== null;
}

function getStorageKey(userId: string): string {
  return `${ITEMS_KEY}_${userId}`;
}

export function getVaultItems(userId: string, masterPassword: string): VaultItem[] {
  if (typeof window === 'undefined') return [];
  const key = getStorageKey(userId);
  const data = localStorage.getItem(key);

  if (!data) return [];

  const encryptedItems = JSON.parse(data);

  return encryptedItems.map((item: any) => ({
    id: item.id,
    title: decrypt(item.title, masterPassword),
    username: decrypt(item.username, masterPassword),
    password: decrypt(item.password, masterPassword),
    url: decrypt(item.url, masterPassword),
    notes: decrypt(item.notes, masterPassword),
    createdAt: item.createdAt,
    updatedAt: item.updatedAt
  }));
}

export function saveVaultItem(userId: string, masterPassword: string, item: Omit<VaultItem, 'id' | 'createdAt' | 'updatedAt'>): VaultItem {
  const key = getStorageKey(userId);
  const data = localStorage.getItem(key);
  const items = data ? JSON.parse(data) : [];

  const newItem = {
    id: crypto.randomUUID(),
    title: encrypt(item.title, masterPassword),
    username: encrypt(item.username, masterPassword),
    password: encrypt(item.password, masterPassword),
    url: encrypt(item.url, masterPassword),
    notes: encrypt(item.notes, masterPassword),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  items.push(newItem);
  localStorage.setItem(key, JSON.stringify(items));

  return {
    id: newItem.id,
    title: item.title,
    username: item.username,
    password: item.password,
    url: item.url,
    notes: item.notes,
    createdAt: newItem.createdAt,
    updatedAt: newItem.updatedAt
  };
}

export function updateVaultItem(userId: string, masterPassword: string, itemId: string, updates: Partial<Omit<VaultItem, 'id' | 'createdAt' | 'updatedAt'>>): boolean {
  const key = getStorageKey(userId);
  const data = localStorage.getItem(key);

  if (!data) return false;

  const items = JSON.parse(data);
  const index = items.findIndex((i: any) => i.id === itemId);

  if (index === -1) return false;

  const currentItem = items[index];
  const decryptedCurrent = {
    title: decrypt(currentItem.title, masterPassword),
    username: decrypt(currentItem.username, masterPassword),
    password: decrypt(currentItem.password, masterPassword),
    url: decrypt(currentItem.url, masterPassword),
    notes: decrypt(currentItem.notes, masterPassword)
  };

  const merged = { ...decryptedCurrent, ...updates };

  items[index] = {
    ...currentItem,
    title: encrypt(merged.title, masterPassword),
    username: encrypt(merged.username, masterPassword),
    password: encrypt(merged.password, masterPassword),
    url: encrypt(merged.url, masterPassword),
    notes: encrypt(merged.notes, masterPassword),
    updatedAt: new Date().toISOString()
  };

  localStorage.setItem(key, JSON.stringify(items));
  return true;
}

export function deleteVaultItem(userId: string, itemId: string): boolean {
  const key = getStorageKey(userId);
  const data = localStorage.getItem(key);

  if (!data) return false;

  const items = JSON.parse(data);
  const filtered = items.filter((i: any) => i.id !== itemId);

  if (filtered.length === items.length) return false;

  localStorage.setItem(key, JSON.stringify(filtered));
  return true;
}
