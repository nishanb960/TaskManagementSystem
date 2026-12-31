# TaskFlow: Task Management System

A full-stack app to create, view, edit and delete tasks, with priority, status, search and filtering.

## Technologies
- React, TypeScript, Vite
- ASP.NET Core Web API (.NET 10), Entity Framework Core, Npgsql
- Supabase PostgreSQL

## Database setup
Run this in the Supabase SQL Editor:

```sql
create table public.tasks (
    id integer generated always as identity primary key,
    title text not null,
    description text,
    priority text not null default 'Medium'
        check (priority in ('Low', 'Medium', 'High')),
    status text not null default 'Pending'
        check (status in ('Pending', 'In Progress', 'Completed')),
    created_at timestamptz not null default now()
);
alter table public.tasks enable row level security;
```

## Run the backend
```powershell
cd TaskManagement.API
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=YOUR_HOST;Port=5432;Database=postgres;Username=YOUR_USER;Password=YOUR_PASSWORD;SSL Mode=Require"
dotnet run --launch-profile http
```

## Run the frontend
```powershell
cd task-management-web
npm install
npm run dev
```
Open http://localhost:5173

## API endpoints
| Method | URL | Action |
|---|---|---|
| GET | /api/tasks | List tasks |
| GET | /api/tasks/{id} | View one task |
| POST | /api/tasks | Create a task |
| PUT | /api/tasks/{id} | Edit a task |
| DELETE | /api/tasks/{id} | Delete a task |

## Limitations
No user login yet, so this version is intended to run locally.