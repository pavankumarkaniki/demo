import type { UserProfile } from '../components/AuthModal';

const API_URL = import.meta.env.VITE_STUDENT_API_URL || 'http://localhost:8080';

interface ApiUser {
  id: string;
  name: string;
  email: string;
  organization: string;
  role: string;
}

interface AuthResponse {
  user: ApiUser;
}

interface SessionResponse {
  user: ApiUser | null;
}

function toUserProfile(user: ApiUser): UserProfile {
  return { ...user, readinessScore: 0, completedMissions: [] };
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const headers = new Headers(options?.headers);
  if (options?.body) headers.set('Content-Type', 'application/json');
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null) as { message?: string } | null;
    throw new Error(body?.message || 'Unable to connect to the student service.');
  }

  return response.status === 204 ? undefined as T : response.json() as Promise<T>;
}

export interface RegistrationResult {
  message: string;
  previewSetupUrl?: string;
}

export async function registerStudent(input: { name: string; email: string; organization: string }) {
  return request<RegistrationResult>('/auth/register', { method: 'POST', body: JSON.stringify(input) });
}

export async function loginStudent(input: { email: string; password: string }) {
  const result = await request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(input) });
  return toUserProfile(result.user);
}

export async function getCurrentStudent() {
  const result = await request<SessionResponse>('/auth/me');
  return result.user ? toUserProfile(result.user) : null;
}

export function logoutStudent() {
  return request<void>('/auth/logout', { method: 'POST' });
}

export async function setStudentPassword(input: { token: string; password: string }) {
  const result = await request<AuthResponse>('/auth/set-password', { method: 'POST', body: JSON.stringify(input) });
  return toUserProfile(result.user);
}
