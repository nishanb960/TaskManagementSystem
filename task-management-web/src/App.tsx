import { useEffect, useState } from 'react'
import { createTask, deleteTask, getTask, getTasks, updateTask } from './api'
import type { Priority, Status, Task, TaskInput } from './api'

const emptyForm: TaskInput = { title: '', description: '', priority: 'Medium', status: 'Pending' }
const priorities: Priority[] = ['Low', 'Medium', 'High']
const statuses: Status[] = ['Pending', 'In Progress', 'Completed']
const css = (text: string) => text.toLowerCase().replace(' ', '-')
const date = (text: string) => new Date(text).toLocaleDateString(undefined, { dateStyle: 'medium' })

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [form, setForm] = useState<TaskInput>(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [selected, setSelected] = useState<Task | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  const showError = (e: Error) => setError(e.message)

  useEffect(() => {
    getTasks().then(setTasks).catch((e: Error) => setError(e.message))
  }, [])

  // Hides the success message after 3 seconds
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 3000)
    return () => clearTimeout(timer)
  }, [notice])

  // Reloads the list and shows a success message
  async function finish(message: string) {
    setTasks(await getTasks())
    setError('')
    setNotice(message)
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
  }

  function goToForm() {
    document.getElementById('form')?.scrollIntoView()
    document.getElementById('title')?.focus({ preventScroll: true })
  }

  async function save() {
    setSaving(true)
    try {
      if (editingId === null) await createTask(form)
      else await updateTask(editingId, form)
      resetForm()
      setSelected(null)
      await finish(editingId === null ? 'Task created' : 'Task updated')
    } catch (e) {
      showError(e as Error)
    }
    setSaving(false)
  }

  async function remove(task: Task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return
    try {
      await deleteTask(task.id)
      if (editingId === task.id) resetForm()
      if (selected?.id === task.id) setSelected(null)
      await finish('Task deleted')
    } catch (e) {
      showError(e as Error)
    }
  }

  function edit(task: Task) {
    const { title, description, priority, status } = task
    setEditingId(task.id)
    setForm({ title, description, priority, status })
    goToForm()
  }

  const done = tasks.filter((t) => t.status === 'Completed').length
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0

  const visible = tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) &&
      (statusFilter === 'All' || t.status === statusFilter) &&
      (priorityFilter === 'All' || t.priority === priorityFilter),
  )

  return (
    <div className="layout">
      <aside>
        <h2>TaskFlow</h2>
        <nav>
          <a href="#dashboard">Dashboard</a>
          <a href="#form">Add task</a>
          <a href="#tasks">Task list</a>
        </nav>
      </aside>

      <main>
        <header id="dashboard">
          <div>
            <h1>Dashboard</h1>
            <p className="muted">Plan, track and complete your work.</p>
          </div>
          <button onClick={goToForm}>+ New task</button>
        </header>

        {error && <p className="error" role="alert">{error}</p>}
        {notice && <p className="toast" role="status">{notice}</p>}

        <section className="cards">
          <div className="card">Total<strong>{tasks.length}</strong></div>
          {statuses.map((s) => (
            <div className="card" key={s}>
              {s}<strong>{tasks.filter((t) => t.status === s).length}</strong>
            </div>
          ))}
        </section>

        <div className="card">
          <span>{percent}% completed</span>
          <progress max="100" value={percent} />
        </div>

        <form id="form" className="card" onSubmit={(e) => { e.preventDefault(); save() }}>
          <h3>{editingId === null ? 'Add task' : 'Edit task'}</h3>
          <label>Title
            <input id="title" required value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <label>Description
            <textarea rows={3} value={form.description ?? ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          <div className="row">
            <label>Priority
              <select value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}>
                {priorities.map((p) => <option key={p}>{p}</option>)}
              </select>
            </label>
            <label>Status
              <select value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as Status })}>
                {statuses.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
          </div>
          <button disabled={saving}>{saving ? 'Saving...' : 'Save task'}</button>
          {editingId !== null && <button type="button" onClick={resetForm}>Cancel</button>}
        </form>

        <section id="tasks">
          <h3>Tasks ({visible.length})</h3>
          <input placeholder="Search by title" value={search}
            onChange={(e) => setSearch(e.target.value)} />
          <select aria-label="Filter by status" value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">All statuses</option>
            {statuses.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select aria-label="Filter by priority" value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}>
            <option value="All">All priorities</option>
            {priorities.map((p) => <option key={p}>{p}</option>)}
          </select>

          {selected && (
            <div className="card">
              <h3>{selected.title}</h3>
              <p>{selected.description || 'No description'}</p>
              <p className="muted">Created {date(selected.createdAt)}</p>
              <button onClick={() => setSelected(null)}>Close</button>
            </div>
          )}

          {visible.length === 0 && <p className="card muted">No tasks found.</p>}
          {visible.map((task) => (
            <div className="card task" key={task.id}>
              <div className="title">
                {task.title}
                <small className="muted">
                  {task.description || 'No description'} · {date(task.createdAt)}
                </small>
              </div>
              <span className={`badge ${css(task.priority)}`}>{task.priority}</span>
              <span className={`badge ${css(task.status)}`}>{task.status}</span>
              <button onClick={() => getTask(task.id).then(setSelected).catch(showError)}>View</button>
              <button onClick={() => edit(task)}>Edit</button>
              <button onClick={() => remove(task)}>Delete</button>
            </div>
          ))}
        </section>
      </main>
    </div>
  )
}

export default App