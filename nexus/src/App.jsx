
import { useState, useEffect } from "react";
import {
  Activity, AlertTriangle, Bell, Boxes, LayoutDashboard,
  GitBranch, Plus, Search, Settings, Shield, Server,
  X, Trash2, CheckCircle, Eye, CircleDot, BarChart3
} from "lucide-react";
import Correlation from "./Correlation";



const signals = [
  { name: "Payment latency spike", service: "Payment Service", time: "2 min ago", level: "Critical" },
  { name: "DB connections elevated", service: "Database", time: "5 min ago", level: "High" },
  { name: "API response degradation", service: "API Gateway", time: "8 min ago", level: "Medium" },
  { name: "CPU utilization warning", service: "Application Server", time: "12 min ago", level: "Low" },
];

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");

  // Incident data is loaded from the .NET backend
  const [incidentList, setIncidentList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Fetch incidents when the dashboard first loads
  useEffect(() => {
    fetch("http://localhost:5134/api/incidents")
      .then((response) => {
        if (!response.ok) throw new Error("Failed to fetch incidents");
        return response.json();
      })
      .then((data) => setIncidentList(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Update incident status through the backend API
  const resolveIncident = async (id) => {
    const incident = incidentList.find((i) => i.id === id);
    if (!incident) return;

    const updatedIncident = {
      ...incident,
      status: "Resolved",
      resolvedAt: new Date().toISOString(),
    };

    try {
      const response = await fetch(`http://localhost:5134/api/incidents/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedIncident),
      });
      if (!response.ok) throw new Error("Failed to resolve incident");
      const savedIncident = await response.json();
      setIncidentList((prev) => prev.map((i) => i.id === id ? savedIncident : i));
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete incident through the backend API
  const deleteIncident = async (id) => {
    try {
      const response = await fetch(`http://localhost:5134/api/incidents/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete incident");
      setIncidentList((prev) => prev.filter((incident) => incident.id !== id));
      if (selectedIncident?.id === id) setSelectedIncident(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredIncidents = incidentList.filter((incident) => {
    const matchesSearch =
      incident.title.toLowerCase().includes(searchText.toLowerCase()) ||
      incident.service.toLowerCase().includes(searchText.toLowerCase());

    const matchesSeverity =
      severityFilter === "All" || incident.severity === severityFilter;

    const matchesStatus =
      statusFilter === "All" || incident.status === statusFilter;

    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const activeCount = incidentList.filter(
    (i) => i.status !== "Resolved"
  ).length;

  const criticalCount = incidentList.filter(
    (i) => i.severity === "Critical" && i.status !== "Resolved"
  ).length;

  const resolvedCount = incidentList.filter(
    (i) => i.status === "Resolved"
  ).length;

  const investigatingCount = incidentList.filter(
    (i) => i.status === "Investigating"
  ).length;

  const severityCounts = {
    Critical: incidentList.filter((i) => i.severity === "Critical").length,
    High: incidentList.filter((i) => i.severity === "High").length,
    Medium: incidentList.filter((i) => i.severity === "Medium").length,
    Low: incidentList.filter((i) => i.severity === "Low").length,
  };

  const maxSeverity = Math.max(1, ...Object.values(severityCounts));

  if (activePage === "correlation") {
    return (
      <div className="min-h-screen bg-slate-950 text-white p-6">
        <button
          onClick={() => setActivePage("dashboard")}
          className="mb-6 text-blue-400 hover:text-blue-300"
        >
          ← Back to Dashboard
        </button>
        <Correlation incidents={incidentList} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex">

      {/* SIDEBAR */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 p-5 hidden md:flex flex-col">

        <div className="flex items-center gap-3 mb-10">
          <div className="bg-blue-600 p-2 rounded-xl">
            <Shield size={23} />
          </div>
          <div>
            <h1 className="text-xl font-bold">Nexus</h1>
            <p className="text-xs text-slate-400">Incident Intelligence</p>
          </div>
        </div>

        <p className="text-xs text-slate-500 uppercase mb-3">Workspace</p>

        <NavItem icon={<LayoutDashboard size={18} />} label="Dashboard" active />
        <NavItem icon={<AlertTriangle size={18} />} label="Incidents" />
        <NavItem icon={<Server size={18} />} label="Services" />

        <button
          onClick={() => setActivePage("correlation")}
          className="flex items-center gap-3 p-3 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 w-full mt-2"
        >
          <GitBranch size={18} />
          Correlation Center
        </button>

        <NavItem icon={<Settings size={18} />} label="Settings" />

        <div className="mt-auto border-t border-slate-800 pt-5">
          <div className="flex items-center gap-3">
            <div className="bg-slate-700 rounded-full w-10 h-10 flex items-center justify-center">
              <Shield size={18} />
            </div>
            <div>
              <p className="text-sm font-medium">Nexus Admin</p>
              <p className="text-xs text-slate-500">System Operator</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main className="flex-1 p-6 lg:p-8 overflow-auto">

        {loading && <p className="text-blue-400 mb-4">Loading incidents from NEXUS API...</p>}
        {error && <p className="text-red-400 mb-4">API error: {error}</p>}

        {/* HEADER */}
        <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold">Incident Dashboard</h2>
            <p className="text-slate-400 mt-1">
              Monitor and manage your infrastructure incidents
            </p>
          </div>

          <div className="flex gap-3">
            <button className="p-3 bg-slate-800 rounded-lg hover:bg-slate-700">
              <Bell size={18} />
            </button>

            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-4 py-3 rounded-lg font-medium"
            >
              <Plus size={18} />
              New Incident
            </button>
          </div>
        </header>

        {/* STATS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

          <StatCard
            title="Active Incidents"
            value={activeCount}
            icon={<AlertTriangle />}
            color="text-orange-400"
          />

          <StatCard
            title="Critical Incidents"
            value={criticalCount}
            icon={<Shield />}
            color="text-red-400"
          />

          <StatCard
            title="Signals Detected"
            value="24"
            icon={<Activity />}
            color="text-blue-400"
          />

          <StatCard
            title="Services Monitored"
            value="12"
            icon={<Boxes />}
            color="text-purple-400"
          />

        </div>

        {/* ANALYTICS */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">

          {/* SEVERITY CHART */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

            <div className="flex items-center gap-3 mb-6">
              <BarChart3 className="text-blue-400" />
              <div>
                <h3 className="font-semibold">Severity Distribution</h3>
                <p className="text-xs text-slate-400">
                  Incident count by severity
                </p>
              </div>
            </div>

            {Object.entries(severityCounts).map(([severity, count]) => {
              const colors = {
                Critical: "bg-red-500",
                High: "bg-orange-500",
                Medium: "bg-yellow-500",
                Low: "bg-green-500",
              };

              const width = (count / maxSeverity) * 100;

              return (
                <div key={severity} className="mb-5">
                  <div className="flex justify-between mb-2 text-sm">
                    <span>{severity}</span>
                    <span className="text-slate-400">{count}</span>
                  </div>

                  <div className="bg-slate-800 rounded-full h-3 overflow-hidden">
                    <div
                      className={`${colors[severity]} h-3 rounded-full transition-all duration-500`}
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </div>
              );
            })}

            <p className="text-xs text-slate-500 mt-4">
              Based on all incidents currently stored.
            </p>
          </div>

          {/* STATUS CHART */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

            <div className="flex items-center gap-3 mb-6">
              <Activity className="text-purple-400" />
              <div>
                <h3 className="font-semibold">Incident Status Overview</h3>
                <p className="text-xs text-slate-400">
                  Current incident lifecycle
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

              <StatusCard
                title="Active"
                count={incidentList.filter(i => i.status === "Active").length}
                color="text-red-400"
                background="bg-red-500/10"
              />

              <StatusCard
                title="Investigating"
                count={investigatingCount}
                color="text-yellow-400"
                background="bg-yellow-500/10"
              />

              <StatusCard
                title="Resolved"
                count={resolvedCount}
                color="text-green-400"
                background="bg-green-500/10"
              />

            </div>

            <div className="mt-8">
              <p className="text-sm text-slate-400 mb-3">
                Total incidents
              </p>

              <div className="flex h-5 rounded-full overflow-hidden bg-slate-800">

                {incidentList.length > 0 && (
                  <>
                    <div
                      className="bg-red-500 transition-all"
                      style={{
                        width: `${incidentList.filter(i => i.status === "Active").length / incidentList.length * 100}%`
                      }}
                    />

                    <div
                      className="bg-yellow-500 transition-all"
                      style={{
                        width: `${investigatingCount / incidentList.length * 100}%`
                      }}
                    />

                    <div
                      className="bg-green-500 transition-all"
                      style={{
                        width: `${resolvedCount / incidentList.length * 100}%`
                      }}
                    />
                  </>
                )}

              </div>

              <div className="flex flex-wrap gap-4 text-xs text-slate-400 mt-4">
                <span><span className="inline-block w-2 h-2 bg-red-500 rounded-full mr-2" />Active</span>
                <span><span className="inline-block w-2 h-2 bg-yellow-500 rounded-full mr-2" />Investigating</span>
                <span><span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2" />Resolved</span>
              </div>
            </div>
          </div>

        </div>

        {/* INCIDENT TABLE */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 mb-8">

          <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
            <div>
              <h3 className="text-lg font-semibold">Recent Incidents</h3>
              <p className="text-sm text-slate-400">
                Search, filter and manage incidents
              </p>
            </div>
          </div>

          {/* SEARCH & FILTER */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">

            <div className="flex items-center gap-3 bg-slate-800 px-3 rounded-lg">
              <Search size={18} className="text-slate-400" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search title or service..."
                className="bg-transparent py-3 w-full outline-none text-sm"
              />
            </div>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-slate-800 px-3 py-3 rounded-lg outline-none text-sm"
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-800 px-3 py-3 rounded-lg outline-none text-sm"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Investigating">Investigating</option>
              <option value="Resolved">Resolved</option>
            </select>

          </div>

          <div className="flex flex-wrap justify-between items-center mb-4 gap-3">
            <p className="text-sm text-slate-400">
              Showing {filteredIncidents.length} of {incidentList.length} incidents
            </p>

            <button
              onClick={() => {
                setSearchText("");
                setSeverityFilter("All");
                setStatusFilter("All");
              }}
              className="text-sm text-blue-400 hover:text-blue-300"
            >
              Clear Filters
            </button>
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[750px]">
              <thead>
                <tr className="text-slate-400 text-sm border-b border-slate-800">
                  <th className="pb-3">Incident</th>
                  <th className="pb-3">Service</th>
                  <th className="pb-3">Severity</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Created</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredIncidents.map((incident) => (
                  <tr
                    key={incident.id}
                    className="border-b border-slate-800/70 hover:bg-slate-800/40"
                  >
                    <td className="py-4 pr-4">
                      <button
                        onClick={() => setSelectedIncident(incident)}
                        className="font-medium text-left hover:text-blue-400 transition"
                      >
                        {incident.title}
                      </button>
                    </td>

                    <td className="py-4 text-slate-300">{incident.service}</td>

                    <td className="py-4">
                      <Severity severity={incident.severity} />
                    </td>

                    <td className="py-4">
                      <Status status={incident.status} />
                    </td>

                    <td className="py-4 text-slate-400 text-sm">
                      {new Date(incident.createdAt).toLocaleString()}
                    </td>

                    <td className="py-4">
                      <div className="flex gap-2">

                        <button
                          onClick={() => setSelectedIncident(incident)}
                          title="View details"
                          className="text-blue-400 hover:text-blue-300 p-2"
                        >
                          <Eye size={17} />
                        </button>

                        {incident.status !== "Resolved" && (
                          <button
                            onClick={() => resolveIncident(incident.id)}
                            title="Resolve incident"
                            className="text-green-400 hover:text-green-300 p-2"
                          >
                            <CheckCircle size={17} />
                          </button>
                        )}

                        <button
                          onClick={() => deleteIncident(incident.id)}
                          title="Delete incident"
                          className="text-red-400 hover:text-red-300 p-2"
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredIncidents.length === 0 && (
              <p className="text-center text-slate-500 py-8">
                No matching incidents found.
              </p>
            )}
          </div>
        </div>

        {/* SERVICE OVERVIEW & SIGNALS */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h3 className="font-semibold text-lg mb-5">Service Overview</h3>
            <ServiceItem name="Payment Service" status="Degraded" />
            <ServiceItem name="API Gateway" status="Operational" />
            <ServiceItem name="Database" status="Degraded" />
            <ServiceItem name="Application Server" status="Operational" />
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h3 className="font-semibold text-lg mb-5">Recent Signal Feed</h3>

            {signals.map((signal, index) => (
              <div
                key={index}
                className="flex justify-between items-center gap-3 border-b border-slate-800 py-4 last:border-0"
              >
                <div>
                  <p className="text-sm font-medium">{signal.name}</p>
                  <p className="text-xs text-slate-400 mt-1">{signal.service}</p>
                </div>

                <div className="text-right">
                  <Severity severity={signal.level} />
                  <p className="text-xs text-slate-500 mt-2">{signal.time}</p>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* CORRELATION */}
        <div className="mt-8 bg-gradient-to-r from-blue-900/40 to-slate-900 border border-blue-900/50 rounded-2xl p-6">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div>
              <h3 className="font-semibold text-lg">Incident Correlation Engine</h3>
              <p className="text-slate-400 text-sm mt-2">
                Analyze incidents and discover possible root causes.
              </p>
            </div>

            <button
              onClick={() => setActivePage("correlation")}
              className="bg-blue-600 hover:bg-blue-500 px-5 py-3 rounded-lg font-medium"
            >
              Open Correlation Center →
            </button>
          </div>
        </div>

      </main>

      {/* CREATE MODAL */}
      {showModal && (
        <IncidentModal
          onClose={() => setShowModal(false)}
          onCreate={async (incident) => {
            try {
              const response = await fetch("http://localhost:5134/api/incidents", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(incident),
              });
              if (!response.ok) throw new Error("Failed to create incident");
              const createdIncident = await response.json();
              setIncidentList((prev) => [createdIncident, ...prev]);
              setShowModal(false);
            } catch (err) {
              setError(err.message);
            }
          }}
        />
      )}

      {/* DETAILS MODAL */}
      {selectedIncident && (
        <IncidentDetails
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
        />
      )}

    </div>
  );
}

/* NAV ITEM */

function NavItem({ icon, label, active = false }) {
  return (
    <button
      className={`flex items-center gap-3 p-3 rounded-lg w-full mb-2 ${
        active
          ? "bg-blue-600/10 text-blue-400"
          : "text-slate-400 hover:bg-slate-800 hover:text-white"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

/* STAT CARD */

function StatCard({ title, value, icon, color }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
      <div className="flex justify-between items-center">
        <p className="text-slate-400 text-sm">{title}</p>
        <div className={color}>{icon}</div>
      </div>
      <h3 className="text-3xl font-bold mt-4">{value}</h3>
    </div>
  );
}

/* STATUS ANALYTICS CARD */

function StatusCard({ title, count, color, background }) {
  return (
    <div className={`${background} rounded-xl p-5`}>
      <p className="text-sm text-slate-400">{title}</p>
      <h3 className={`text-3xl font-bold mt-3 ${color}`}>{count}</h3>
    </div>
  );
}

/* SEVERITY */

function Severity({ severity }) {
  const styles = {
    Critical: "bg-red-500/10 text-red-400 border-red-500/20",
    High: "bg-orange-500/10 text-orange-400 border-orange-500/20",
    Medium: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    Low: "bg-green-500/10 text-green-400 border-green-500/20",
  };

  return (
    <span className={`text-xs px-3 py-1 rounded-full border ${styles[severity] || styles.Low}`}>
      {severity}
    </span>
  );
}

/* STATUS */

function Status({ status }) {
  const styles = {
    Active: "bg-red-500/10 text-red-400",
    Investigating: "bg-yellow-500/10 text-yellow-400",
    Resolved: "bg-green-500/10 text-green-400",
  };

  return (
    <span className={`text-xs px-3 py-1 rounded-full ${styles[status] || styles.Active}`}>
      {status}
    </span>
  );
}

/* SERVICE */

function ServiceItem({ name, status }) {
  const operational = status === "Operational";

  return (
    <div className="flex justify-between items-center py-4 border-b border-slate-800 last:border-0">
      <div className="flex items-center gap-3">
        <Server size={18} className="text-slate-400" />
        <span>{name}</span>
      </div>

      <span className={`text-sm ${operational ? "text-green-400" : "text-orange-400"}`}>
        <CircleDot size={12} className="inline mr-2" />
        {status}
      </span>
    </div>
  );
}

/* CREATE INCIDENT MODAL */

function IncidentModal({ onClose, onCreate }) {
  const [title, setTitle] = useState("");
  const [service, setService] = useState("");
  const [severity, setSeverity] = useState("Medium");
  const [description, setDescription] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title.trim() || !service.trim()) return;

    onCreate({
      id: Date.now(),
      title,
      service,
      severity,
      status: "Active",
      description,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-lg">

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Create New Incident</h2>
          <button onClick={onClose}><X /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Incident title"
            className="w-full bg-slate-800 p-3 rounded-lg outline-none"
            required
          />

          <input
            value={service}
            onChange={(e) => setService(e.target.value)}
            placeholder="Affected service"
            className="w-full bg-slate-800 p-3 rounded-lg outline-none"
            required
          />

          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            className="w-full bg-slate-800 p-3 rounded-lg outline-none"
          >
            <option>Critical</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Incident description..."
            rows="4"
            className="w-full bg-slate-800 p-3 rounded-lg outline-none resize-none"
          />

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 rounded-lg"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg"
            >
              Create Incident
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

/* INCIDENT DETAILS */

function IncidentDetails({ incident, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">

        <div className="flex justify-between items-start gap-4 mb-6">
          <div>
            <p className="text-xs text-slate-500 mb-2">INCIDENT DETAILS</p>
            <h2 className="text-xl font-bold">{incident.title}</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X />
          </button>
        </div>

        <div className="flex gap-3 mb-6">
          <Severity severity={incident.severity} />
          <Status status={incident.status} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">

          <div className="bg-slate-800/70 p-4 rounded-xl">
            <p className="text-xs text-slate-400 mb-2">Affected Service</p>
            <p className="font-medium">{incident.service}</p>
          </div>

          <div className="bg-slate-800/70 p-4 rounded-xl">
            <p className="text-xs text-slate-400 mb-2">Incident ID</p>
            <p className="font-medium">INC-{incident.id}</p>
          </div>

          <div className="bg-slate-800/70 p-4 rounded-xl">
            <p className="text-xs text-slate-400 mb-2">Created At</p>
            <p className="text-sm font-medium">
              {new Date(incident.createdAt).toLocaleString()}
            </p>
          </div>

          <div className="bg-slate-800/70 p-4 rounded-xl">
            <p className="text-xs text-slate-400 mb-2">Resolved At</p>
            <p className="text-sm font-medium">
              {incident.resolvedAt
                ? new Date(incident.resolvedAt).toLocaleString()
                : "Not yet resolved"}
            </p>
          </div>

        </div>

        <div className="mb-6">
          <h3 className="font-semibold mb-3">Description</h3>
          <div className="bg-slate-800/70 p-4 rounded-xl text-slate-300 leading-relaxed">
            {incident.description || "No description provided."}
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-4">Incident Timeline</h3>

          <div className="border-l-2 border-slate-700 ml-2 space-y-6">

            <div className="relative pl-6">
              <div className="absolute -left-[9px] bg-blue-500 rounded-full w-4 h-4" />
              <p className="font-medium">Incident Created</p>
              <p className="text-sm text-slate-400 mt-1">
                Incident was reported and added to the dashboard.
              </p>
              <p className="text-xs text-slate-500 mt-2">
                {new Date(incident.createdAt).toLocaleString()}
              </p>
            </div>

            {incident.status === "Investigating" && (
              <div className="relative pl-6">
                <div className="absolute -left-[9px] bg-yellow-500 rounded-full w-4 h-4" />
                <p className="font-medium">Investigation</p>
                <p className="text-sm text-slate-400 mt-1">
                  The incident is currently being investigated.
                </p>
              </div>
            )}

            {incident.status === "Active" && (
              <div className="relative pl-6">
                <div className="absolute -left-[9px] bg-orange-500 rounded-full w-4 h-4" />
                <p className="font-medium">Incident Active</p>
                <p className="text-sm text-slate-400 mt-1">
                  The incident requires attention.
                </p>
              </div>
            )}

            {incident.status === "Resolved" && (
              <div className="relative pl-6">
                <div className="absolute -left-[9px] bg-green-500 rounded-full w-4 h-4" />
                <p className="font-medium">Incident Resolved</p>
                <p className="text-sm text-slate-400 mt-1">
                  The incident has been marked as resolved.
                </p>
                <p className="text-xs text-slate-500 mt-2">
                  {incident.resolvedAt
                    ? new Date(incident.resolvedAt).toLocaleString()
                    : "Resolution timestamp unavailable"}
                </p>
              </div>
            )}

          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-7 w-full bg-slate-800 hover:bg-slate-700 rounded-lg py-3"
        >
          Close Details
        </button>

      </div>
    </div>
  );
}
