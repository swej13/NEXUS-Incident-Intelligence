# NEXUS – Incident Intelligence Platform

NEXUS is a full-stack incident management dashboard designed to monitor, manage and track infrastructure incidents through a modern web interface.

## Tech Stack

- **Frontend:** React, JavaScript, Vite
- **Backend:** C#, .NET 10 Minimal API
- **API:** REST API
- **Styling:** CSS
- **Version Control:** Git & GitHub

## Features

- Incident dashboard
- Incident severity monitoring
- Incident status overview
- Incident listing
- Create new incidents
- Update existing incidents
- Delete incidents
- REST API integration

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/incidents` | Get all incidents |
| GET | `/api/incidents/{id}` | Get incident by ID |
| POST | `/api/incidents` | Create an incident |
| PUT | `/api/incidents/{id}` | Update an incident |
| DELETE | `/api/incidents/{id}` | Delete an incident |

## Running the Project

### Backend

```bash
cd Nexus.Api
dotnet run
```

### Frontend

```bash
cd nexus
npm install
npm run dev
```

## Project Status

Currently under development. Future enhancements include AI-powered incident analysis, root cause suggestions and intelligent incident correlation.

---

Developed as a full-stack portfolio project.
