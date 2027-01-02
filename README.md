# TaskFlow: Task Management System

A full-stack app for planning and tracking tasks, built as a learning project.

![TaskFlow dashboard](docs/dashboard.png)

## Features
- Create, view, edit and delete tasks
- Priority (Low, Medium, High) and status (Pending, In Progress, Completed)
- Search by title, and filter by status or priority
- Dashboard with summary cards and a progress bar
- Responsive layout for desktop and mobile

## Technologies
- React, TypeScript, Vite
- ASP.NET Core Web API (.NET 10), Entity Framework Core, Npgsql
- Supabase PostgreSQL

## How it works
React dashboard → ASP.NET Core API → Supabase PostgreSQL

## Prerequisites
Node.js, .NET 10 SDK, Git and a Supabase account.

## Get the code
```powershell
git clone https://github.com/nishanb960/TaskManagementSystem.git
cd TaskManagementSystem
```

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
Use the Session pooler details from Supabase's **Connect** button.

```powershell
cd TaskManagement.API
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=YOUR_HOST;Port=5432;Database=postgres;Username=YOUR_USER;Password=YOUR_PASSWORD;SSL Mode=Require"
dotnet run --launch-profile http
```

## Run the frontend
In a second terminal, from the project folder:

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

## Future improvements
User login, due dates, automated tests and online deployment.

## Author
Nishan Basnet ([nishanb960](https://github.com/nishanb960))