import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

const API_URL = "http://localhost:8000";

const navItems = [
  ["Dashboard", "/dashboard"],
  ["Users", "/users"],
  ["Candidates", "/candidates"],
  ["Recruiters", "/recruiters"],
  ["Jobs", "/jobs"],
  ["Applications", "/applications"],
  ["Interviews", "/interviews"],
  ["AI Screening", "/ai-screening"],
  ["Employees", "/employees"],
  ["FAQ", "/faq"],
  ["Reports", "/reports"],
  ["Settings", "/settings"],
];

export default function Jobs() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedJob, setSelectedJob] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState({
    title: "",
    skills: "",
    description: "",
    hr_id: "",
    location: "",
    salary: "",
    experience_required: "",
    job_type: "",
    deadline: "",
    status: "open",
  });

  useEffect(() => {
    const stored = localStorage.getItem("hiremind_user");

    if (!stored) {
      router.push("/");
      return;
    }

    try {
      const loggedInUser = JSON.parse(stored);

      if (loggedInUser.role !== "admin") {
        router.push("/dashboard");
        return;
      }

      setUser(loggedInUser);
      loadJobs();
    } catch {
      localStorage.removeItem("hiremind_user");
      router.push("/");
    }
  }, [router]);

  const loadJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/admin/jobs`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to load jobs"
        );
      }

      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to server"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      alert("Job title is required.");
      return;
    }

    if (!form.skills.trim()) {
      alert("Skills are required.");
      return;
    }

    try {
      setCreating(true);

      const payload = {
        title: form.title.trim(),
        skills: form.skills.trim(),
        description: form.description.trim(),
        hr_id:
          form.hr_id.trim() === ""
            ? null
            : Number(form.hr_id),
        location: form.location.trim(),
        salary: form.salary.trim(),
        experience_required:
          form.experience_required.trim() === ""
            ? null
            : Number(form.experience_required),
        job_type: form.job_type.trim(),
        deadline:
          form.deadline.trim() === ""
            ? null
            : form.deadline,
        status: form.status,
      };

      const response = await fetch(
        `${API_URL}/admin/jobs`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to create job"
        );
      }

      setShowCreateModal(false);

      setForm({
        title: "",
        skills: "",
        description: "",
        hr_id: "",
        location: "",
        salary: "",
        experience_required: "",
        job_type: "",
        deadline: "",
        status: "open",
      });

      await loadJobs();

      alert("Job created successfully.");
    } catch (err) {
      alert(
        err.message ||
          "Something went wrong while creating the job."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (job) => {
    let newStatus;

    if (job.status === "open") {
      newStatus = "closed";
    } else {
      newStatus = "open";
    }

    const confirmed = window.confirm(
      `Are you sure you want to mark "${job.title}" as ${newStatus}?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/admin/jobs/${job.id}/status?status=${newStatus}`,
        {
          method: "PUT",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            "Unable to update job status"
        );
      }

      setSelectedJob(null);

      await loadJobs();
    } catch (err) {
      alert(
        err.message ||
          "Unable to update job status"
      );
    }
  };

  const handleDeleteJob = async (job) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${job.title}"?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/jobs/${job.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            "Unable to delete job"
        );
      }

      setSelectedJob(null);

      await loadJobs();
    } catch (err) {
      alert(
        err.message ||
          "Unable to delete job"
      );
    }
  };

  const filteredJobs = useMemo(() => {
    const searchText =
      search.toLowerCase().trim();

    return jobs.filter((job) => {
      const matchesSearch =
        !searchText ||
        String(job.id).includes(searchText) ||
        (job.title || "")
          .toLowerCase()
          .includes(searchText) ||
        (job.skills || "")
          .toLowerCase()
          .includes(searchText) ||
        (job.location || "")
          .toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === "all" ||
        job.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    });
  }, [jobs, search, statusFilter]);

  const totalJobs = jobs.length;

  const openJobs = jobs.filter(
    (job) => job.status === "open"
  ).length;

  const closedJobs = jobs.filter(
    (job) => job.status === "closed"
  ).length;

  const totalApplications = jobs.reduce(
    (total, job) =>
      total +
      Number(job.application_count || 0),
    0
  );

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  const formatValue = (value) => {
    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return "Not provided";
    }

    return value;
  };

  const logout = () => {
    localStorage.removeItem(
      "hiremind_user"
    );

    router.push("/");
  };

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-slate-900 flex">

      {/* =====================================================
          SIDEBAR
      ====================================================== */}

      <aside className="hidden lg:flex w-[260px] shrink-0 bg-[#111315] text-white min-h-screen px-5 py-6 flex-col sticky top-0 h-screen">

        <div className="px-3 mb-9">

          <div className="flex items-center gap-3">

            <div className="h-9 w-9 rounded-xl bg-white text-[#111315] flex items-center justify-center font-bold">
              H
            </div>

            <div>

              <h1 className="text-[17px] font-semibold tracking-tight">
                HireMind AI
              </h1>

              <p className="text-[11px] text-white/45 mt-0.5">
                Administration
              </p>

            </div>

          </div>

        </div>

        <p className="px-3 mb-3 text-[10px] uppercase tracking-[0.18em] text-white/35">
          Workspace
        </p>

        <nav className="space-y-1">

          {navItems.map(
            ([label, path]) => (

              <button
                key={path}
                onClick={() =>
                  router.push(path)
                }
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] transition ${
                  label === "Jobs"
                    ? "bg-[#eef5ff] text-blue-600 font-medium"
                    : "text-white/65 hover:bg-white/[0.07] hover:text-white"
                }`}
              >

                <span>{label}</span>

                {label === "Jobs" && (
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                )}

              </button>

            )
          )}

        </nav>

        <div className="mt-auto pt-5 border-t border-white/10">

          <div className="px-3 mb-3">

            <p className="text-xs text-white/40">
              Signed in as
            </p>

            <p className="text-sm text-white/80 truncate mt-1">
              {user.email}
            </p>

          </div>

          <button
            onClick={logout}
            className="w-full text-left px-3.5 py-2.5 rounded-xl text-[13px] text-white/55 hover:bg-white/[0.07] hover:text-white transition"
          >
            Log out
          </button>

        </div>

      </aside>


      {/* =====================================================
          MAIN CONTENT
      ====================================================== */}

      <main className="flex-1 min-w-0">

        <div className="max-w-[1500px] mx-auto px-5 sm:px-8 lg:px-10 py-6 lg:py-9">

          {/* MOBILE HEADER */}

          <div className="lg:hidden flex items-center justify-between mb-7">

            <button
              onClick={() =>
                router.push("/dashboard")
              }
              className="font-semibold tracking-tight"
            >
              HireMind AI
            </button>

            <button
              onClick={logout}
              className="text-sm text-slate-500"
            >
              Logout
            </button>

          </div>


          {/* =================================================
              HEADER
          ================================================== */}

          <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 pb-7 border-b border-slate-200">

            <div>

              <button
                onClick={() =>
                  router.push("/dashboard")
                }
                className="text-xs text-slate-400 hover:text-slate-700 transition mb-4"
              >
                ← Dashboard
              </button>

              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                Administration / Recruitment
              </p>

              <h2 className="font-serif text-4xl md:text-5xl font-medium tracking-tight mt-2">
                Jobs
              </h2>

              <p className="text-[15px] leading-7 text-slate-500 mt-2 max-w-xl">
                Manage job openings, requirements,
                application activity and recruitment
                status from one centralized workspace.
              </p>

            </div>


            <div className="flex items-center gap-3">

              <button
                onClick={loadJobs}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium hover:bg-slate-50 transition"
              >
                Refresh
              </button>

              <button
                onClick={() =>
                  setShowCreateModal(true)
                }
                className="px-4 py-2.5 rounded-xl bg-[#111315] text-white text-sm font-medium hover:bg-black transition"
              >
                + Create job
              </button>

            </div>

          </header>


          {/* =================================================
              STATISTICS
          ================================================== */}

          <section className="grid grid-cols-2 xl:grid-cols-4 gap-3 mt-6">

            <div className="bg-white border border-slate-200 rounded-2xl px-5 py-5">

              <p className="text-xs text-slate-400">
                Total jobs
              </p>

              <p className="text-2xl font-semibold tracking-tight mt-2">
                {totalJobs}
              </p>

            </div>


            <div className="bg-white border border-slate-200 rounded-2xl px-5 py-5">

              <p className="text-xs text-slate-400">
                Open
              </p>

              <p className="text-2xl font-semibold tracking-tight mt-2">
                {openJobs}
              </p>

            </div>


            <div className="bg-white border border-slate-200 rounded-2xl px-5 py-5">

              <p className="text-xs text-slate-400">
                Closed
              </p>

              <p className="text-2xl font-semibold tracking-tight mt-2">
                {closedJobs}
              </p>

            </div>


            <div className="bg-white border border-slate-200 rounded-2xl px-5 py-5">

              <p className="text-xs text-slate-400">
                Applications
              </p>

              <p className="text-2xl font-semibold tracking-tight mt-2">
                {totalApplications}
              </p>

            </div>

          </section>


          {/* =================================================
              FILTERS
          ================================================== */}

          <section className="bg-white border border-slate-200 rounded-2xl p-4 mt-4">

            <div className="flex flex-col xl:flex-row gap-3">

              <input
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search by job title, skills, location or ID..."
                className="flex-1 bg-[#f7f7f5] border border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-slate-300 transition"
              />

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value
                  )
                }
                className="xl:w-48 bg-[#f7f7f5] border border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-slate-300"
              >

                <option value="all">
                  All status
                </option>

                <option value="open">
                  Open
                </option>

                <option value="closed">
                  Closed
                </option>

                <option value="draft">
                  Draft
                </option>

              </select>

            </div>

          </section>


          {/* ERROR */}

          {error && (

            <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              {error}
            </div>

          )}


          {/* =================================================
              JOB DIRECTORY
          ================================================== */}

          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden mt-4">

            <div className="px-5 sm:px-6 py-5 border-b border-slate-200">

              <h3 className="font-serif text-2xl font-medium">
                Job directory
              </h3>

              <p className="text-xs text-slate-400 mt-1">
                {filteredJobs.length} job
                {filteredJobs.length === 1
                  ? ""
                  : "s"} shown
              </p>

            </div>


            {loading ? (

              <div className="p-14 text-center text-sm text-slate-400">
                Loading jobs...
              </div>

            ) : filteredJobs.length === 0 ? (

              <div className="p-14 text-center">

                <div className="mx-auto h-12 w-12 rounded-2xl bg-[#f7f7f5] flex items-center justify-center text-slate-400">
                  —
                </div>

                <p className="text-sm font-medium mt-4">
                  No jobs found
                </p>

                <p className="text-xs text-slate-400 mt-1">
                  Try changing your search or filters,
                  or create a new job.
                </p>

              </div>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full min-w-[1100px]">

                  <thead>

                    <tr className="border-b border-slate-100">

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Job
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Skills
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Location
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Applications
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Status
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Posted
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Action
                      </th>

                    </tr>

                  </thead>


                  <tbody>

                    {filteredJobs.map((job) => (

                      <tr
                        key={job.id}
                        className="border-b border-slate-100 last:border-0 hover:bg-[#fbfbfa] transition"
                      >

                        {/* JOB */}

                        <td className="px-6 py-5">

                          <div className="flex items-center gap-3">

                            <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-sm font-semibold text-slate-600">
                              J
                            </div>

                            <div>

                              <p className="text-sm font-medium text-slate-800">
                                {job.title ||
                                  "Untitled job"}
                              </p>

                              <p className="text-xs text-slate-400 mt-0.5">
                                Job #{job.id}
                              </p>

                              {job.job_type && (
                                <p className="text-[11px] text-slate-400 mt-0.5">
                                  {job.job_type}
                                </p>
                              )}

                            </div>

                          </div>

                        </td>


                        {/* SKILLS */}

                        <td className="px-6 py-5 max-w-[280px]">

                          <p className="text-sm text-slate-500 line-clamp-2">
                            {job.skills ||
                              "Not provided"}
                          </p>

                        </td>


                        {/* LOCATION */}

                        <td className="px-6 py-5 text-sm text-slate-500">

                          {job.location ||
                            "Not provided"}

                        </td>


                        {/* APPLICATIONS */}

                        <td className="px-6 py-5">

                          <span className="inline-flex items-center justify-center min-w-8 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">

                            {job.application_count ||
                              0}

                          </span>

                        </td>


                        {/* STATUS */}

                        <td className="px-6 py-5">

                          <span className="inline-flex items-center gap-2 text-xs font-medium">

                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                job.status ===
                                "open"
                                  ? "bg-emerald-500"
                                  : job.status ===
                                    "closed"
                                  ? "bg-slate-400"
                                  : "bg-amber-500"
                              }`}
                            />

                            <span className="text-slate-600 capitalize">
                              {job.status ||
                                "unknown"}
                            </span>

                          </span>

                        </td>


                        {/* POSTED */}

                        <td className="px-6 py-5 text-sm text-slate-500">

                          {formatDate(
                            job.posted_at
                          )}

                        </td>


                        {/* ACTION */}

                        <td className="px-6 py-5">

                          <div className="flex items-center gap-4">

                            <button
                              onClick={() =>
                                setSelectedJob(
                                  job
                                )
                              }
                              className="text-sm font-medium text-slate-800 hover:text-black"
                            >
                              View
                            </button>

                            <button
                              onClick={() =>
                                handleStatusChange(
                                  job
                                )
                              }
                              className="text-sm text-slate-400 hover:text-slate-800"
                            >
                              {job.status ===
                              "open"
                                ? "Close"
                                : "Open"}
                            </button>

                          </div>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        </div>

      </main>


      {/* =====================================================
          JOB DETAILS MODAL
      ====================================================== */}

      {selectedJob && (

        <div
          className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px] px-4 flex items-center justify-center"
          onClick={() =>
            setSelectedJob(null)
          }
        >

          <div
            className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* HEADER */}

            <div className="px-6 py-6 border-b border-slate-200 flex items-start justify-between">

              <div>

                <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-slate-400">
                  Job listing
                </p>

                <h3 className="font-serif text-3xl font-medium mt-1">
                  Job details
                </h3>

              </div>

              <button
                onClick={() =>
                  setSelectedJob(null)
                }
                className="h-9 w-9 rounded-xl hover:bg-slate-100 text-xl text-slate-400"
              >
                ×
              </button>

            </div>


            {/* BODY */}

            <div className="p-6 overflow-y-auto">

              {/* TITLE */}

              <div className="flex items-start gap-4 mb-7">

                <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center font-semibold text-slate-600">
                  J
                </div>

                <div className="min-w-0">

                  <h4 className="text-2xl font-medium">
                    {selectedJob.title ||
                      "Untitled job"}
                  </h4>

                  <p className="text-sm text-slate-500 mt-1">
                    Job #{selectedJob.id}
                  </p>

                </div>

              </div>


              {/* DETAILS */}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Status
                  </p>

                  <p className="text-sm font-medium mt-2 capitalize">
                    {formatValue(
                      selectedJob.status
                    )}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Job type
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {formatValue(
                      selectedJob.job_type
                    )}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4 md:col-span-2">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Required skills
                  </p>

                  <p className="text-sm font-medium mt-2 leading-6">
                    {formatValue(
                      selectedJob.skills
                    )}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Location
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {formatValue(
                      selectedJob.location
                    )}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Salary
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {formatValue(
                      selectedJob.salary
                    )}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Experience
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {selectedJob.experience_required !==
                      null &&
                    selectedJob.experience_required !==
                      undefined
                      ? `${selectedJob.experience_required} years`
                      : "Not provided"}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Applications
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {selectedJob.application_count ||
                      0}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Deadline
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {formatDate(
                      selectedJob.deadline
                    )}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Posted
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {formatDate(
                      selectedJob.posted_at
                    )}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4 md:col-span-2">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Description
                  </p>

                  <p className="text-sm text-slate-600 mt-2 leading-7 whitespace-pre-wrap">
                    {formatValue(
                      selectedJob.description
                    )}
                  </p>

                </div>

              </div>

            </div>


            {/* FOOTER */}

            <div className="px-6 py-4 bg-[#f7f7f5] border-t border-slate-200 flex justify-between gap-3">

              <button
                onClick={() =>
                  handleDeleteJob(
                    selectedJob
                  )
                }
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50"
              >
                Delete
              </button>

              <div className="flex gap-3">

                <button
                  onClick={() =>
                    setSelectedJob(null)
                  }
                  className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium hover:bg-slate-50"
                >
                  Close
                </button>

                <button
                  onClick={() =>
                    handleStatusChange(
                      selectedJob
                    )
                  }
                  className="px-4 py-2.5 rounded-xl bg-[#111315] text-white text-sm font-medium hover:bg-black"
                >
                  {selectedJob.status ===
                  "open"
                    ? "Close job"
                    : "Open job"}
                </button>

              </div>

            </div>

          </div>

        </div>

      )}


      {/* =====================================================
          CREATE JOB MODAL
      ====================================================== */}

      {showCreateModal && (

        <div
          className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px] px-4 flex items-center justify-center"
          onClick={() =>
            setShowCreateModal(false)
          }
        >

          <div
            className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* CREATE HEADER */}

            <div className="px-6 py-6 border-b border-slate-200 flex items-start justify-between">

              <div>

                <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-slate-400">
                  Recruitment
                </p>

                <h3 className="font-serif text-3xl font-medium mt-1">
                  Create new job
                </h3>

              </div>

              <button
                onClick={() =>
                  setShowCreateModal(false)
                }
                className="h-9 w-9 rounded-xl hover:bg-slate-100 text-xl text-slate-400"
              >
                ×
              </button>

            </div>


            {/* FORM */}

            <form
              onSubmit={handleCreateJob}
              className="p-6 overflow-y-auto"
            >

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                {/* TITLE */}

                <div className="md:col-span-2">

                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Job title *
                  </label>

                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) =>
                      updateForm(
                        "title",
                        e.target.value
                      )
                    }
                    placeholder="e.g. Frontend Developer Intern"
                    required
                    className="w-full bg-[#f7f7f5] border border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-slate-300"
                  />

                </div>


                {/* SKILLS */}

                <div className="md:col-span-2">

                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Required skills *
                  </label>

                  <input
                    type="text"
                    value={form.skills}
                    onChange={(e) =>
                      updateForm(
                        "skills",
                        e.target.value
                      )
                    }
                    placeholder="Python, React, FastAPI, SQL"
                    required
                    className="w-full bg-[#f7f7f5] border border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-slate-300"
                  />

                </div>


                {/* LOCATION */}

                <div>

                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Location
                  </label>

                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) =>
                      updateForm(
                        "location",
                        e.target.value
                      )
                    }
                    placeholder="Ahmedabad / Remote"
                    className="w-full bg-[#f7f7f5] border border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-slate-300"
                  />

                </div>


                {/* SALARY */}

                <div>

                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Salary
                  </label>

                  <input
                    type="text"
                    value={form.salary}
                    onChange={(e) =>
                      updateForm(
                        "salary",
                        e.target.value
                      )
                    }
                    placeholder="₹25,000 / month"
                    className="w-full bg-[#f7f7f5] border border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-slate-300"
                  />

                </div>


                {/* EXPERIENCE */}

                <div>

                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Experience required
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={
                      form.experience_required
                    }
                    onChange={(e) =>
                      updateForm(
                        "experience_required",
                        e.target.value
                      )
                    }
                    placeholder="0"
                    className="w-full bg-[#f7f7f5] border border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-slate-300"
                  />

                </div>


                {/* JOB TYPE */}

                <div>

                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Job type
                  </label>

                  <select
                    value={form.job_type}
                    onChange={(e) =>
                      updateForm(
                        "job_type",
                        e.target.value
                      )
                    }
                    className="w-full bg-[#f7f7f5] border border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-slate-300"
                  >

                    <option value="">
                      Select job type
                    </option>

                    <option value="Full Time">
                      Full Time
                    </option>

                    <option value="Part Time">
                      Part Time
                    </option>

                    <option value="Internship">
                      Internship
                    </option>

                    <option value="Contract">
                      Contract
                    </option>

                  </select>

                </div>


                {/* HR ID */}

                <div>

                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Recruiter ID
                  </label>

                  <input
                    type="number"
                    min="1"
                    value={form.hr_id}
                    onChange={(e) =>
                      updateForm(
                        "hr_id",
                        e.target.value
                      )
                    }
                    placeholder="Optional"
                    className="w-full bg-[#f7f7f5] border border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-slate-300"
                  />

                </div>


                {/* DEADLINE */}

                <div>

                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Application deadline
                  </label>

                  <input
                    type="date"
                    value={form.deadline}
                    onChange={(e) =>
                      updateForm(
                        "deadline",
                        e.target.value
                      )
                    }
                    className="w-full bg-[#f7f7f5] border border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-slate-300"
                  />

                </div>


                {/* STATUS */}

                <div>

                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Status
                  </label>

                  <select
                    value={form.status}
                    onChange={(e) =>
                      updateForm(
                        "status",
                        e.target.value
                      )
                    }
                    className="w-full bg-[#f7f7f5] border border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-slate-300"
                  >

                    <option value="open">
                      Open
                    </option>

                    <option value="draft">
                      Draft
                    </option>

                    <option value="closed">
                      Closed
                    </option>

                  </select>

                </div>


                {/* DESCRIPTION */}

                <div className="md:col-span-2">

                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Job description
                  </label>

                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      updateForm(
                        "description",
                        e.target.value
                      )
                    }
                    rows={5}
                    placeholder="Describe the role, responsibilities and requirements..."
                    className="w-full bg-[#f7f7f5] border border-transparent rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-slate-300 resize-none"
                  />

                </div>

              </div>


              {/* FORM FOOTER */}

              <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-slate-200">

                <button
                  type="button"
                  onClick={() =>
                    setShowCreateModal(false)
                  }
                  className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2.5 rounded-xl bg-[#111315] text-white text-sm font-medium hover:bg-black disabled:opacity-50"
                >
                  {creating
                    ? "Creating..."
                    : "Create job"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}