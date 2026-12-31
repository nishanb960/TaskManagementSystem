using Microsoft.EntityFrameworkCore;
using TaskManagement.API.Data;
using TaskManagement.API.Models;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();

// Connect to Supabase using the saved secret
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

var api = app.MapGroup("/api/tasks");

// View all tasks, newest first
api.MapGet("/", async (AppDbContext db) =>
    Results.Ok(await db.Tasks.OrderByDescending(t => t.Id).ToListAsync()));

// View one task
api.MapGet("/{id:int}", async (int id, AppDbContext db) =>
{
    var task = await db.Tasks.FindAsync(id);
    return task is null ? Results.NotFound() : Results.Ok(task);
});

// Create a task
api.MapPost("/", async (TaskInput input, AppDbContext db) =>
{
    var error = Validate(input);
    if (error is not null) return Results.BadRequest(new { error });

    var task = new TaskItem { CreatedAt = DateTime.UtcNow };
    Copy(input, task);
    db.Tasks.Add(task);
    await db.SaveChangesAsync();
    return Results.Created($"/api/tasks/{task.Id}", task);
});

// Edit a task
api.MapPut("/{id:int}", async (int id, TaskInput input, AppDbContext db) =>
{
    var task = await db.Tasks.FindAsync(id);
    if (task is null) return Results.NotFound();

    var error = Validate(input);
    if (error is not null) return Results.BadRequest(new { error });

    Copy(input, task);
    await db.SaveChangesAsync();
    return Results.Ok(task);
});

// Delete a task
api.MapDelete("/{id:int}", async (int id, AppDbContext db) =>
{
    var task = await db.Tasks.FindAsync(id);
    if (task is null) return Results.NotFound();

    db.Tasks.Remove(task);
    await db.SaveChangesAsync();
    return Results.NoContent();
});

app.Run();

static string? Validate(TaskInput input)
{
    if (string.IsNullOrWhiteSpace(input.Title)) return "Title is required.";
    if (!new[] { "Low", "Medium", "High" }.Contains(input.Priority))
        return "Priority must be Low, Medium or High.";
    if (!new[] { "Pending", "In Progress", "Completed" }.Contains(input.Status))
        return "Status must be Pending, In Progress or Completed.";
    return null;
}

static void Copy(TaskInput input, TaskItem task)
{
    task.Title = input.Title.Trim();
    task.Description = input.Description;
    task.Priority = input.Priority;
    task.Status = input.Status;
}