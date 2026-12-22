import type { components } from "./generated";

export type TaskCreate = components['schemas']['TaskCreate']
export type TaskUpdate = components['schemas']['TaskUpdate']
export type TaskGet = components['schemas']['TaskGet']
export type ReplyGet = components['schemas']['ReplyGet']
export type CategoryCreate = components['schemas']['CategoryCreate']
export type CategoryUpdate = components['schemas']['CategoryUpdate']
export type CategoryGet = components['schemas']['CategoryGet']
export type StatusGet = components['schemas']['StatusGet']

const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));

    const detail = body.details ?? body.detail;

    const message =
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail.map((item) => item.msg ?? JSON.stringify(item)).join("\n")
          : detail
            ? JSON.stringify(detail)
            : `Error ${res.status}`;

    throw new Error(message);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}


export const api = {
  getTasks: () => 
    request<TaskGet[]>("/tasks", { method: "GET" }),
  
  getReply: () =>
    request<ReplyGet[]>("/tasks/reply", { method: "GET" }),

  getCategories: () =>
    request<CategoryGet[]>("/categories"),

  getStatuses: () => 
    request<StatusGet[]>("/statuses", { method: "GET" }),

  createTask: (body: TaskCreate) =>
    request<number>("/tasks/create", { method: "POST", body: JSON.stringify(body) }),

  createCategory: (body: CategoryCreate) =>
    request<number>("/categories/create", { method: "POST", body: JSON.stringify(body) }),

  updateTask: (taskId: number, body: TaskUpdate) => 
    request<void>(`/tasks/update/${taskId}`, { method: "PATCH", body: JSON.stringify(body) }),

  updateCategory: (taskId: number, body: CategoryUpdate) =>
    request<void>(`/categories/update/${taskId}`, { method: "PATCH", body: JSON.stringify(body) }),

  deleteTask: (taskId: number) =>
    request<void>(`/tasks/delete/${taskId}`, { method: "DELETE" }),

  deleteAllTasks: () =>
    request<number>("/tasks/clear", { method: "DELETE" }),

  deleteCategory: (categoryId: number) =>
    request<void>(`/categories/delete/${categoryId}`, { method: "DELETE" }),
}
