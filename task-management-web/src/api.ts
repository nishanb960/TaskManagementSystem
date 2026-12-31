export type Priority = 'Low' | 'Medium' | 'High'
export type Status = 'Pending' | 'In Progress' | 'Completed'
export type TaskInput = {
  title: string
  description: string | null
  priority: Priority
  status: Status
}
export type Task = TaskInput & { id: number; createdAt: string }

// One helper used by all five operations
async function request<T>(url: string, method = 'GET', body?: TaskInput): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)
  if (response.status === 204) return undefined as T // delete returns nothing
  return response.json()
}

export const getTasks = () => request<Task[]>('/api/tasks')
export const getTask = (id: number) => request<Task>(`/api/tasks/${id}`)
export const createTask = (input: TaskInput) => request<Task>('/api/tasks', 'POST', input)
export const updateTask = (id: number, input: TaskInput) => request<Task>(`/api/tasks/${id}`, 'PUT', input)
export const deleteTask = (id: number) => request<void>(`/api/tasks/${id}`, 'DELETE')