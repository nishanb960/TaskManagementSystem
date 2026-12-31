using Microsoft.EntityFrameworkCore;
using TaskManagement.API.Models;

namespace TaskManagement.API.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<TaskItem> Tasks => Set<TaskItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var task = modelBuilder.Entity<TaskItem>();
        task.ToTable("tasks", "public");
        task.Property(t => t.Id).HasColumnName("id");
        task.Property(t => t.Title).HasColumnName("title");
        task.Property(t => t.Description).HasColumnName("description");
        task.Property(t => t.Priority).HasColumnName("priority");
        task.Property(t => t.Status).HasColumnName("status");
        task.Property(t => t.CreatedAt).HasColumnName("created_at");
    }
}