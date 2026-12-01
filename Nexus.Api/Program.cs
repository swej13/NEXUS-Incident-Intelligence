
using Nexus.Api;

var builder = WebApplication.CreateBuilder(args);

// CORS - Allow React frontend to communicate with .NET backend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReact", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// Apply CORS policy
app.UseCors("AllowReact");

// Sample incident data
var incidents = new List<Incident>
{
    new Incident
    {
        Id = 1,
        Title = "Database Connection Failure",
        Description = "The database is not responding.",
        Severity = "Critical",
        Status = "Investigating",
        Service = "Database",
        CreatedAt = DateTime.Now
    },

    new Incident
    {
        Id = 2,
        Title = "API Response Delay",
        Description = "API response time is very slow.",
        Severity = "High",
        Status = "Active",
        Service = "API Gateway",
        CreatedAt = DateTime.Now
    },

    new Incident
    {
        Id = 3,
        Title = "Login Failure",
        Description = "Users are unable to login.",
        Severity = "Medium",
        Status = "Active",
        Service = "Authentication",
        CreatedAt = DateTime.Now
    }
};

// GET - Get all incidents
app.MapGet("/api/incidents", () =>
{
    return incidents;
});

// GET - Get incident by ID
app.MapGet("/api/incidents/{id:int}", (int id) =>
{
    var incident = incidents.Find(i => i.Id == id);

    if (incident == null)
    {
        return Results.NotFound("Incident not found");
    }

    return Results.Ok(incident);
});

// POST - Create a new incident
app.MapPost("/api/incidents", (Incident incident) =>
{
    incident.Id = incidents.Count + 1;
    incident.CreatedAt = DateTime.Now;

    incidents.Add(incident);

    return Results.Ok(incident);
});

// PUT - Update an existing incident
app.MapPut("/api/incidents/{id:int}", (int id, Incident updatedIncident) =>
{
    var incident = incidents.Find(i => i.Id == id);

    if (incident == null)
    {
        return Results.NotFound("Incident not found");
    }

    incident.Title = updatedIncident.Title;
    incident.Description = updatedIncident.Description;
    incident.Severity = updatedIncident.Severity;
    incident.Status = updatedIncident.Status;
    incident.Service = updatedIncident.Service;

    return Results.Ok(incident);
});

// DELETE - Delete an incident
app.MapDelete("/api/incidents/{id:int}", (int id) =>
{
    var incident = incidents.Find(i => i.Id == id);

    if (incident == null)
    {
        return Results.NotFound("Incident not found");
    }

    incidents.Remove(incident);

    return Results.Ok("Incident deleted successfully");
});

// Start application
app.Run();
