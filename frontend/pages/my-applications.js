import { useEffect, useState } from "react";
import { useRouter } from "next/router";

const API_URL = "http://localhost:8000";

export default function MyApplications() {
  const router = useRouter();

  const [applications, setApplications] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("hiremind_user");

    if (!stored) {
      router.push("/");
      return;
    }

    const user = JSON.parse(stored);

    if (user.role !== "candidate") {
      router.push("/dashboard");
      return;
    }

    loadApplications(user.id);
  }, [router]);

  const loadApplications = async (userId) => {
    try {
      const res = await fetch(
        `${API_URL}/applications/candidate/${userId}`
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.detail || "Could not load applications");
        return;
      }

      setApplications(data);
    } catch (err) {
      setError("Could not connect to server");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("hiremind_user");
    router.push("/");
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "applied":
        return "bg-blue-100 text-blue-700";

      case "shortlisted":
        return "bg-green-100 text-green-700";

      case "rejected":
        return "bg-red-100 text-red-700";

      case "selected":
        return "bg-purple-100 text-purple-700";

      case "interview":
        return "bg-yellow-100 text-yellow-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">

      {/* Sidebar */}
      <aside className="hidden md:flex w-64 bg-slate-900 text-white min-h-screen p-6 flex-col">

        <div className="mb-10">
          <h1 className="text-2xl font-bold">
            HireMind AI
          </h1>

          <p className="text-xs text-slate-400 mt-1">
            Candidate Portal
          </p>
        </div>

        <nav className="space-y-2">

          <button
            onClick={() => router.push("/candidate-dashboard")}
            className="w-full text-left px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            Dashboard
          </button>

          <button
            onClick={() => router.push("/find-jobs")}
            className="w-full text-left px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            Find Jobs
          </button>

          <button
            className="w-full text-left px-4 py-3 rounded-lg bg-blue-600"
          >
            My Applications
          </button>

          <button
            onClick={() => router.push("/candidate-profile")}
            className="w-full text-left px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            My Profile
          </button>

          <button
            className="w-full text-left px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            Resume
          </button>

          <button
            className="w-full text-left px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            Interviews
          </button>

          <button
            className="w-full text-left px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            Notifications
          </button>

        </nav>

        <button
          onClick={handleLogout}
          className="mt-auto w-full text-left px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition"
        >
          Logout
        </button>

      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10">

        <div className="mb-8">

          <button
            onClick={() => router.push("/candidate-dashboard")}
            className="text-sm text-blue-600 hover:text-blue-800 mb-4"
          >
            ← Back to Dashboard
          </button>

          <p className="text-sm text-blue-600 font-medium">
            APPLICATION TRACKING
          </p>

          <h2 className="text-3xl font-bold text-slate-900 mt-1">
            My Applications
          </h2>

          <p className="text-slate-500 mt-2">
            Track the status of jobs you have applied for.
          </p>

        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 mb-6">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (

          <div className="bg-white border rounded-2xl p-12 text-center">
            <p className="text-slate-500">
              Loading applications...
            </p>
          </div>

        ) : applications.length === 0 ? (

          /* Empty State */
          <div className="bg-white border rounded-2xl p-12 text-center">

            <div className="text-5xl mb-4">
              📋
            </div>

            <h3 className="text-xl font-semibold text-slate-800">
              No applications yet
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              You have not applied for any jobs yet.
            </p>

            <button
              onClick={() => router.push("/find-jobs")}
              className="mt-6 bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition"
            >
              Find Jobs
            </button>

          </div>

        ) : (

          /* Application List */
          <div className="space-y-5">

            {applications.map((application) => (

              <div
                key={application.id}
                className="bg-white border rounded-2xl p-6 hover:shadow-md transition"
              >

                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5">

                  <div className="flex-1">

                    <div className="flex items-center gap-3 mb-3">

                      <h3 className="text-xl font-bold text-slate-900">
                        {application.title}
                      </h3>

                      <span
                        className={`text-xs px-3 py-1 rounded-full font-medium ${getStatusStyle(
                          application.status
                        )}`}
                      >
                        {application.status || "Applied"}
                      </span>

                    </div>

                    <p className="text-sm text-slate-600">
                      <span className="font-medium">
                        Required Skills:
                      </span>{" "}
                      {application.skills}
                    </p>

                    {application.description && (
                      <p className="text-sm text-slate-500 mt-3 leading-6">
                        {application.description}
                      </p>
                    )}

                    <p className="text-xs text-slate-400 mt-4">
                      Application ID: #{application.id}
                    </p>

                  </div>

                  <div className="text-sm text-slate-500">
                    Application Status
                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </main>
    </div>
  );
}