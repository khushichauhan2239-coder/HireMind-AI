import { useEffect, useState } from "react";
import { useRouter } from "next/router";

const API_URL = "http://localhost:8000";

export default function FindJobs() {
  const router = useRouter();

  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [applyingJob, setApplyingJob] = useState(null);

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

    loadJobs();
  }, [router]);

  const loadJobs = async () => {
    try {
      const res = await fetch(`${API_URL}/jobs`);

      if (!res.ok) {
        throw new Error("Failed to load jobs");
      }

      const data = await res.json();
      setJobs(data);
    } catch (err) {
      setError("Could not load available jobs");
    }
  };

  // ---------- Apply for Job ----------
  const handleApply = async (jobId) => {
    setError("");
    setSuccess("");
    setApplyingJob(jobId);

    try {
      const stored = localStorage.getItem("hiremind_user");

      if (!stored) {
        router.push("/");
        return;
      }

      const user = JSON.parse(stored);

      if (user.role !== "candidate") {
        setError("Only candidates can apply for jobs.");
        return;
      }

      const res = await fetch(`${API_URL}/applications`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: user.id,
          job_id: jobId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.detail || "Could not submit application");
        return;
      }

      setSuccess(
        `Application submitted successfully for ${data.job_title}!`
      );
    } catch (err) {
      setError("Could not connect to server");
    } finally {
      setApplyingJob(null);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const text =
      `${job.title} ${job.skills} ${job.description || ""}`.toLowerCase();

    return text.includes(search.toLowerCase());
  });

  const handleLogout = () => {
    localStorage.removeItem("hiremind_user");
    router.push("/");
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
            className="w-full text-left px-4 py-3 rounded-lg bg-blue-600"
          >
            Find Jobs
          </button>

          <button
            onClick={() => router.push("/my-applications")}
            className="w-full text-left px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition"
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

        {/* Header */}
        <div className="mb-8">

          <button
            onClick={() => router.push("/candidate-dashboard")}
            className="text-sm text-blue-600 hover:text-blue-800 mb-4"
          >
            ← Back to Dashboard
          </button>

          <p className="text-sm text-blue-600 font-medium">
            CAREER OPPORTUNITIES
          </p>

          <h2 className="text-3xl font-bold text-slate-900 mt-1">
            Find Jobs
          </h2>

          <p className="text-slate-500 mt-2">
            Discover opportunities that match your skills and career goals.
          </p>

        </div>

        {/* Search */}
        <div className="bg-white border rounded-2xl p-5 mb-8">

          <div className="flex flex-col md:flex-row gap-3">

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by job title, skills or keywords..."
              className="flex-1 border border-slate-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <button
              className="bg-blue-600 text-white px-7 py-3 rounded-xl font-medium hover:bg-blue-700 transition"
            >
              Search
            </button>

          </div>

        </div>

        {/* Success Message */}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 mb-6">
            {success}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 mb-6">
            {error}
          </div>
        )}

        {/* Results Header */}
        <div className="flex items-center justify-between mb-5">

          <div>
            <h3 className="text-xl font-bold text-slate-900">
              Available Jobs
            </h3>

            <p className="text-sm text-slate-500 mt-1">
              {filteredJobs.length} job
              {filteredJobs.length !== 1 ? "s" : ""} available
            </p>
          </div>

        </div>

        {/* Jobs */}
        {filteredJobs.length === 0 ? (

          <div className="bg-white border rounded-2xl text-center py-16">

            <div className="text-5xl mb-4">
              🔍
            </div>

            <h3 className="text-lg font-semibold text-slate-700">
              No jobs found
            </h3>

            <p className="text-sm text-slate-400 mt-2">
              Try searching with a different job title or skill.
            </p>

          </div>

        ) : (

          <div className="space-y-5">

            {filteredJobs.map((job) => (

              <div
                key={job.id}
                className="bg-white border rounded-2xl p-6 hover:shadow-md hover:border-blue-200 transition"
              >

                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5">

                  <div className="flex-1">

                    <div className="flex items-center gap-3 mb-3">

                      <h3 className="text-xl font-bold text-slate-900">
                        {job.title}
                      </h3>

                      <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full">
                        Open
                      </span>

                    </div>

                    <p className="text-sm text-slate-600 mb-3">
                      <span className="font-medium">
                        Required Skills:
                      </span>{" "}
                      {job.skills}
                    </p>

                    {job.description && (
                      <p className="text-sm text-slate-500 leading-6">
                        {job.description}
                      </p>
                    )}

                    <p className="text-xs text-slate-400 mt-4">
                      Job ID: #{job.id}
                    </p>

                  </div>

                  <button
                    onClick={() => handleApply(job.id)}
                    disabled={applyingJob === job.id}
                    className="bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {applyingJob === job.id
                      ? "Applying..."
                      : "Apply Now"}
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

      </main>
    </div>
  );
}