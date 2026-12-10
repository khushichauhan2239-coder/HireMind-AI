import React, { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";

const API = "http://localhost:8000";

export default function AIAgent() {
  const [agentStatus, setAgentStatus] = useState("Active");
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);

  const agents = [
    {
      name: "Resume Processing Agent",
      description: "Extracts candidate information from uploaded resumes.",
      status: "Active",
    },
    {
      name: "Candidate Matching Agent",
      description: "Compares candidate skills with job requirements.",
      status: "Active",
    },
    {
      name: "Shortlisting Agent",
      description: "Assists HR in identifying suitable candidates.",
      status: "Active",
    },
    {
      name: "Notification Agent",
      description: "Handles recruitment-related notifications.",
      status: "Active",
    },
    {
      name: "Interview Agent",
      description: "Conducts and evaluates AI-assisted interviews.",
      status: "Active",
    },
  ];

  const runAgentCheck = async () => {
    setLoading(true);

    try {
      const response = await fetch(`${API}/docs`);

      if (response.ok) {
        setAgentStatus("Active");

        setActivities((prev) => [
          {
            action: "Agent engine checked",
            time: new Date().toLocaleTimeString(),
          },
          ...prev,
        ]);
      } else {
        setAgentStatus("Offline");
      }
    } catch (error) {
      setAgentStatus("Offline");
    }

    setLoading(false);
  };

  useEffect(() => {
    runAgentCheck();
  }, []);

  return (
    <AdminLayout>

      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="flex items-end justify-between mb-8">

          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-gray-400">
              AI & Automation
            </p>

            <h1 className="text-3xl font-semibold mt-2">
              AI Agent
            </h1>

            <p className="text-sm text-gray-500 mt-2">
              Central control center for HireMind AI recruitment agents.
            </p>
          </div>

          <button
            onClick={runAgentCheck}
            disabled={loading}
            className="px-5 py-2.5 rounded-lg bg-[#111315] text-white text-sm hover:bg-black transition"
          >
            {loading ? "Checking..." : "Run Agent Check"}
          </button>

        </div>

        {/* STATUS */}
        <div className="bg-white border border-black/[0.06] rounded-2xl p-6 mb-6">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-xs uppercase tracking-wider text-gray-400">
                Agent Engine
              </p>

              <h2 className="text-xl font-medium mt-2">
                Recruitment Agent Orchestrator
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Coordinates AI-assisted recruitment operations.
              </p>
            </div>

            <div className="flex items-center gap-2">

              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  agentStatus === "Active"
                    ? "bg-emerald-500"
                    : "bg-red-500"
                }`}
              />

              <span className="text-sm font-medium">
                {agentStatus}
              </span>

            </div>

          </div>

        </div>

        {/* AGENTS */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

          {agents.map((agent) => (

            <div
              key={agent.name}
              className="bg-white border border-black/[0.06] rounded-2xl p-6"
            >

              <div className="flex justify-between items-start">

                <div className="w-10 h-10 rounded-xl bg-[#f1f2f0] flex items-center justify-center">
                  ✦
                </div>

                <span className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                  {agent.status}
                </span>

              </div>

              <h3 className="font-medium mt-5">
                {agent.name}
              </h3>

              <p className="text-sm text-gray-500 leading-6 mt-2">
                {agent.description}
              </p>

            </div>

          ))}

        </div>

        {/* ACTIVITY */}
        <div className="bg-white border border-black/[0.06] rounded-2xl mt-6">

          <div className="px-6 py-5 border-b border-black/[0.06]">
            <h2 className="font-medium">
              Agent Activity
            </h2>

            <p className="text-xs text-gray-400 mt-1">
              Recent agent engine activity
            </p>
          </div>

          <div className="p-6">

            {activities.length === 0 ? (

              <p className="text-sm text-gray-400">
                No agent activity yet.
              </p>

            ) : (

              <div className="space-y-4">

                {activities.map((item, index) => (

                  <div
                    key={index}
                    className="flex items-center justify-between text-sm"
                  >

                    <span>
                      {item.action}
                    </span>

                    <span className="text-xs text-gray-400">
                      {item.time}
                    </span>

                  </div>

                ))}

              </div>

            )}

          </div>

        </div>

      </div>

    </AdminLayout>
  );
}