import { useEffect, useState } from 'react'
import { createTask, deleteTask, getTask, getTasks, updateTask } from './api'
import type { Priority, Status, Task, TaskInput } from './api'

const emptyForm: TaskInput = { title: '', description: '', priority: 'Medium', status: 'Pending' }
const priorities: Priority[] = ['Low', 'Medium', 'High']
const statuses: Status[] = ['Pending', 'In Progress', 'Completed']
const css = (text: string) => text.toLowerCase().replace(' ', '-')

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [form, setForm] = useState<TaskInput>(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [selected, setSelected] = useState<Task | null>(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const showError = (e: Error) => setError(e.message)
  const load = () => getTasks().then(setTasks).catch(showError)

  useEffect(() => {
    getTasks().then(setTasks).catch((e: Error) => setError(e.message))
  }, [])

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
  }

  async function save() {
    setSaving(true)
    setError('')
    try {
      if (editingId === null) await createTask(form)
      else await updateTask(editingId, form)
      resetForm()
      setSelected(null)
      await load()
    } catch (e) {
      showError(e as Error)
    }
    setSaving(false)
  }

  async function remove(id: number) {
    if (!window.confirm('Delete this task?')) return
    try {
      await deleteTask(id)
      if (editingId === id) resetForm()
      if (selected?.id === id) setSelected(null)
      await load()
    } catch (e) {
      showError(e as Error)
    }
  }

  function edit(task: Task) {
    setEditingId(task.id)
    setForm({
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
    })
    document.getElementById('form')?.scrollIntoView({ behavior: 'smooth' })
  }

  // Search and status filter
  const visible = tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) &&
      (filter === 'All' || t.status === filter),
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
        <h1 id="dashboard">Dashboard</h1>
        {error && <p className="error">{error}</p>}

        <section className="cards">
          <div className="card">Total<strong>{tasks.length}</strong></div>
          {statuses.map((s) => (
            <div className="card" key={s}>
              {s}<strong>{tasks.filter((t) => t.status === s).length}</strong>
            </div>
          ))}
        </section>

        <form id="form" className="card" onSubmit={(e) => { e.preventDefault(); save() }}>
          <h3>{editingId === null ? 'Add task' : 'Edit task'}</h3>
          <input placeholder="Title" required value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <textarea placeholder="Description" value={form.description ?? ''}
            onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <select aria-label="Priority" value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}>
            {priorities.map((p) => <option key={p}>{p}</option>)}
          </select>
          <select aria-label="Status" value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as Status })}>
            {statuses.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          {editingId !== null && <button type="button" onClick={resetForm}>Cancel</button>}
        </form>

        <section id="tasks">
          <h3>Tasks</h3>
          <input placeholder="Search by title" value={search}
            onChange={(e) => setSearch(e.target.value)} />
          <select aria-label="Filter by status" value={filter}
            onChange={(e) => setFilter(e.target.value)}>
            <option>All</option>
            {statuses.map((s) => <option key={s}>{s}</option>)}
          </select>

          {selected && (
            <div className="card">
              <h3>{selected.title}</h3>
              <p>{selected.description || 'No description'}</p>
              <p>Created: {new Date(selected.createdAt).toLocaleString()}</p>
              <button onClick={() => setSelected(null)}>Close</button>
            </div>
          )}

          {visible.length === 0 && <p>No tasks found.</p>}
          {visible.map((task) => (
            <div className="card task" key={task.id}>
              <span className="title">{task.title}</span>
              <span className={`badge ${css(task.priority)}`}>{task.priority}</span>
              <span className={`badge ${css(task.status)}`}>{task.status}</span>
              <button onClick={() => getTask(task.id).then(setSelected).catch(showError)}>View</button>
              <button onClick={() => edit(task)}>Edit</button>
              <button onClick={() => remove(task.id)}>Delete</button>
            </div>
          ))}
        </section>
      </main>
    </div>
  )
}

export default App