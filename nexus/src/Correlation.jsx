
import { useState } from "react";
import {
  GitBranch,
  AlertTriangle,
  Activity,
  Server,
  Database,
  Network,
  BrainCircuit,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

function analyzeSignals(incidents) {
  const signals = incidents.map((incident, index) => {
    const keywords = (incident.title + " " + incident.service)
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((word) => word.length > 3);

    return {
      id: incident.id || index,
      title: incident.title,
      service: incident.service,
      time: incident.time,
      severity: incident.severity,
      keywords: keywords,
    };
  });

  const keywordCounts = {};

  signals.forEach((signal) => {
    signal.keywords.forEach((keyword) => {
      keywordCounts[keyword] = (keywordCounts[keyword] || 0) + 1;
    });
  });

  const commonKeywords = Object.keys(keywordCounts).filter(
    (keyword) => keywordCounts[keyword] > 1
  );

  const affectedServices = [
    ...new Set(signals.map((signal) => signal.service)),
  ];

  const score = Math.min(
    95,
    30 + signals.length * 10 + commonKeywords.length * 10
  );

  let rootCause = "No strong common pattern detected yet.";

  let recommendation =
    "Review individual incidents and look for shared infrastructure dependencies.";

  if (signals.length >= 2 && commonKeywords.length > 0) {
    rootCause =
      "Multiple incidents share similar keywords. A common infrastructure or service dependency may be involved.";

    recommendation =
      "Investigate the services and components associated with the matched keywords.";
  }

  if (signals.length >= 3) {
    rootCause =
      "Multiple incidents are active across services. A shared infrastructure dependency may be contributing to these incidents.";

    recommendation =
      "Check infrastructure health, service dependencies, connectivity and resource utilization.";
  }

  return {
    signals,
    affectedServices,
    commonKeywords,
    score,
    rootCause,
    recommendation,
  };
}

function Correlation({ incidents = [] }) {
  const [refreshCount, setRefreshCount] = useState(0);

  const analysis = analyzeSignals(incidents);

  const signals = analysis.signals;

  return (
    <div className="min-h-screen bg-[#080c14] text-white p-8">

      {/* HEADER */}

      <div className="flex justify-between items-center mb-8">
        <div>
          <p className="text-sm text-gray-500">
            Workspace / Correlation Center
          </p>

          <h1 className="text-3xl font-semibold mt-2">
            Correlation Center
          </h1>

          <p className="text-gray-400 mt-2">
            Discover relationships between system signals and incidents.
          </p>
        </div>

        <button
          onClick={() => setRefreshCount((count) => count + 1)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-4 py-3 rounded-xl text-sm"
        >
          <RefreshCw size={17} />
          Re-analyze
        </button>
      </div>

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-3 gap-5 mb-8">

        <Summary
          title="Signals Analyzed"
          value={signals.length}
          icon={Activity}
          color="text-blue-400"
        />

        <Summary
          title="Potential Clusters"
          value={
            signals.length >= 2 &&
            analysis.commonKeywords.length > 0
              ? "1"
              : "0"
          }
          icon={GitBranch}
          color="text-purple-400"
        />

        <Summary
          title="Affected Services"
          value={analysis.affectedServices.length}
          icon={Server}
          color="text-orange-400"
        />

      </div>

      {/* ANALYSIS */}

      <div className="rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-500/10 to-[#0e1420] p-6 mb-8">

        <div className="flex items-center gap-3 mb-6">

          <div className="h-12 w-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
            <BrainCircuit className="text-blue-400" size={24} />
          </div>

          <div>
            <h2 className="text-xl font-semibold">
              Nexus Correlation Analysis
            </h2>

            <p className="text-sm text-blue-400">
              Rule-based incident analysis
            </p>
          </div>

        </div>

        <div className="grid grid-cols-2 gap-6">

          <div className="rounded-xl bg-black/20 border border-white/5 p-5">

            <p className="text-sm text-gray-400">
              Potential Root Cause
            </p>

            <p className="text-gray-200 mt-3 leading-7">
              {analysis.rootCause}
            </p>

          </div>

          <div className="rounded-xl bg-black/20 border border-white/5 p-5">

            <p className="text-sm text-gray-400">
              Correlation Score
            </p>

            <div className="flex items-center gap-4 mt-4">

              <div className="flex-1 h-3 rounded-full bg-gray-800 overflow-hidden">

                <div
                  className="h-full rounded-full bg-blue-500 transition-all duration-500"
                  style={{
                    width: `${analysis.score}%`,
                  }}
                />

              </div>

              <span className="text-xl font-semibold text-blue-400">
                {analysis.score}%
              </span>

            </div>

            <p className="text-xs text-gray-500 mt-3">
              Demo score calculated using incident count and keyword matches.
              It is not an AI probability.
            </p>

          </div>

        </div>

      </div>

      {/* RELATIONSHIP MAP */}

      <div className="rounded-2xl border border-white/10 bg-[#0e1420] p-6 mb-8">

        <h2 className="text-xl font-semibold mb-6">
          Incident Relationship Map
        </h2>

        {signals.length === 0 ? (

          <div className="text-gray-500 text-sm">
            No incidents available to display.
          </div>

        ) : (

          <div className="flex flex-col items-center">

            <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-5 text-center w-full max-w-md">

              <BrainCircuit className="mx-auto text-blue-400 mb-3" size={28} />

              <p className="font-semibold">
                Incident Analysis Group
              </p>

              <p className="text-xs text-gray-400 mt-2">
                {signals.length} incidents being analyzed
              </p>

            </div>

            <div className="h-10 w-1 bg-blue-500/40" />

            <div className="grid grid-cols-2 gap-4 w-full">

              {signals.map((signal) => (
                <SignalNode
                  key={signal.id}
                  signal={signal}
                />
              ))}

            </div>

          </div>

        )}

      </div>

      {/* INCIDENTS */}

      <div className="rounded-2xl border border-white/10 bg-[#0e1420] p-6 mb-8">

        <h2 className="text-xl font-semibold mb-6">
          Analyzed Incidents
        </h2>

        {signals.length === 0 ? (

          <p className="text-sm text-gray-500">
            No incidents found. Create an incident from the dashboard first.
          </p>

        ) : (

          <div className="space-y-4">

            {signals.map((signal) => (

              <div
                key={signal.id}
                className="flex items-center gap-4 border-b border-white/5 pb-4 last:border-0"
              >

                <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <Activity className="text-blue-400" size={18} />
                </div>

                <div className="flex-1">

                  <p className="font-medium">
                    {signal.title}
                  </p>

                  <p className="text-xs text-gray-500 mt-1">
                    {signal.service} · {signal.time}
                  </p>

                </div>

                <SeverityBadge severity={signal.severity} />

              </div>

            ))}

          </div>

        )}

      </div>

      {/* KEYWORD MATCHES */}

      <div className="rounded-2xl border border-white/10 bg-[#0e1420] p-6 mb-8">

        <h2 className="text-xl font-semibold mb-4">
          Common Keywords
        </h2>

        {analysis.commonKeywords.length === 0 ? (

          <p className="text-sm text-gray-500">
            No common keywords found among the incidents.
          </p>

        ) : (

          <div className="flex flex-wrap gap-3">

            {analysis.commonKeywords.map((keyword) => (

              <span
                key={keyword}
                className="px-4 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm"
              >
                {keyword}
              </span>

            ))}

          </div>

        )}

      </div>

      {/* INVESTIGATION */}

      <div className="rounded-2xl border border-white/10 bg-[#0e1420] p-6">

        <div className="flex items-center gap-3 mb-5">

          <AlertTriangle className="text-yellow-400" size={22} />

          <h2 className="text-xl font-semibold">
            Suggested Investigation
          </h2>

        </div>

        <div className="flex gap-4 items-start">

          <div className="h-9 w-9 rounded-xl bg-yellow-500/10 flex items-center justify-center">
            <ArrowRight className="text-yellow-400" size={18} />
          </div>

          <div>

            <p className="font-medium text-gray-200">
              Recommended Next Step
            </p>

            <p className="text-sm text-gray-400 mt-2 leading-6">
              {analysis.recommendation}
            </p>

          </div>

        </div>

        <div className="mt-6 flex flex-wrap gap-3">

          {analysis.affectedServices.map((service) => (

            <span
              key={service}
              className="rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-sm text-gray-300"
            >
              {service}
            </span>

          ))}

        </div>

      </div>

    </div>
  );
}

/* SUMMARY CARD */

function Summary({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0e1420] p-5">

      <div className="flex justify-between items-center">

        <p className="text-sm text-gray-400">
          {title}
        </p>

        <Icon className={color} size={20} />

      </div>

      <h3 className="text-3xl font-semibold mt-4">
        {value}
      </h3>

    </div>
  );
}

/* SIGNAL NODE */

function SignalNode({ signal }) {

  let Icon = Server;

  if (signal.service === "Database") {
    Icon = Database;
  }

  if (signal.service === "Network") {
    Icon = Network;
  }

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5">

      <div className="flex items-center gap-3">

        <Icon size={20} className="text-blue-400" />

        <div>

          <p className="font-medium">
            {signal.service}
          </p>

          <p className="text-xs text-gray-500">
            {signal.title}
          </p>

        </div>

      </div>

    </div>
  );
}

/* SEVERITY */

function SeverityBadge({ severity }) {

  const styles = {
    Critical: "bg-red-500/10 text-red-400",
    High: "bg-orange-500/10 text-orange-400",
    Medium: "bg-yellow-500/10 text-yellow-400",
    Low: "bg-green-500/10 text-green-400",
  };

  return (
    <span
      className={`px-3 py-1 rounded-lg text-xs ${
        styles[severity] || "bg-gray-500/10 text-gray-400"
      }`}
    >
      {severity}
    </span>
  );
}

export default Correlation;
