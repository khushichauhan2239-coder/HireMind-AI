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

export default function Applications() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedApplication, setSelectedApplication] =
    useState(null);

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
      loadApplications();
    } catch {
      localStorage.removeItem("hiremind_user");
      router.push("/");
    }
  }, [router]);

  const loadApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/admin/applications`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            "Unable to load applications"
        );
      }

      setApplications(
        Array.isArray(data) ? data : []
      );
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to server"
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredApplications = useMemo(() => {
    const searchText =
      search.toLowerCase().trim();

    return applications.filter((application) => {
      const matchesSearch =
        !searchText ||
        String(application.id).includes(
          searchText
        ) ||
        String(
          application.candidate_id || ""
        ).includes(searchText) ||
        String(
          application.job_id || ""
        ).includes(searchText) ||
        (application.candidate_name || "")
          .toLowerCase()
          .includes(searchText) ||
        (application.candidate_email || "")
          .toLowerCase()
          .includes(searchText) ||
        (application.job_title || "")
          .toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === "all" ||
        application.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    });
  }, [
    applications,
    search,
    statusFilter,
  ]);

  const totalApplications =
    applications.length;

  const pendingApplications =
    applications.filter(
      (application) =>
        application.status === "pending"
    ).length;

  const shortlistedApplications =
    applications.filter(
      (application) =>
        application.status === "shortlisted"
    ).length;

  const rejectedApplications =
    applications.filter(
      (application) =>
        application.status === "rejected"
    ).length;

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

  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      );
  };

  const getStatusClass = (status) => {
    if (status === "pending") {
      return "bg-amber-50 text-amber-700";
    }

    if (status === "shortlisted") {
      return "bg-emerald-50 text-emerald-700";
    }

    if (status === "rejected") {
      return "bg-red-50 text-red-700";
    }

    if (status === "selected") {
      return "bg-blue-50 text-blue-700";
    }

    return "bg-slate-100 text-slate-600";
  };

  const logout = () => {
    localStorage.removeItem(
      "hiremind_user"
    );

    router.push("/");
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
                  label === "Applications"
                    ? "bg-[#eef5ff] text-blue-600 font-medium"
                    : "text-white/65 hover:bg-white/[0.07] hover:text-white"
                }`}
              >

                <span>{label}</span>

                {label ===
                  "Applications" && (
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
          MAIN
      ====================================================== */}

      <main className="flex-1 min-w-0">

        <div className="max-w-[1500px] mx-auto px-5 sm:px-8 lg:px-10 py-6 lg:py-9">

          {/* MOBILE HEADER */}

          <div className="lg:hidden flex items-center justify-between mb-7">

            <button
              onClick={() =>
                router.push(
                  "/dashboard"
                )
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
                  router.push(
                    "/dashboard"
                  )
                }
                className="text-xs text-slate-400 hover:text-slate-700 transition mb-4"
              >
                ← Dashboard
              </button>

              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                Administration / Recruitment
              </p>

              <h2 className="font-serif text-4xl md:text-5xl font-medium tracking-tight mt-2">
                Applications
              </h2>

              <p className="text-[15px] leading-7 text-slate-500 mt-2 max-w-xl">
                Track candidate applications,
                recruitment progress and application
                status from one centralized workspace.
              </p>

            </div>

            <button
              onClick={loadApplications}
              className="self-start md:self-auto px-4 py-2.5 rounded-xl bg-[#111315] text-white text-sm hover:bg-black transition"
            >
              Refresh
            </button>

          </header>


          {/* =================================================
              STATISTICS
          ================================================== */}

          <section className="grid grid-cols-2 xl:grid-cols-4 gap-3 mt-6">

            <div className="bg-white border border-slate-200 rounded-2xl px-5 py-5">

              <p className="text-xs text-slate-400">
                Total applications
              </p>

              <p className="text-2xl font-semibold tracking-tight mt-2">
                {totalApplications}
              </p>

            </div>


            <div className="bg-white border border-slate-200 rounded-2xl px-5 py-5">

              <p className="text-xs text-slate-400">
                Pending
              </p>

              <p className="text-2xl font-semibold tracking-tight mt-2">
                {pendingApplications}
              </p>

            </div>


            <div className="bg-white border border-slate-200 rounded-2xl px-5 py-5">

              <p className="text-xs text-slate-400">
                Shortlisted
              </p>

              <p className="text-2xl font-semibold tracking-tight mt-2">
                {shortlistedApplications}
              </p>

            </div>


            <div className="bg-white border border-slate-200 rounded-2xl px-5 py-5">

              <p className="text-xs text-slate-400">
                Rejected
              </p>

              <p className="text-2xl font-semibold tracking-tight mt-2">
                {rejectedApplications}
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
                  setSearch(
                    e.target.value
                  )
                }
                placeholder="Search by candidate, email, job or application ID..."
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

                <option value="pending">
                  Pending
                </option>

                <option value="shortlisted">
                  Shortlisted
                </option>

                <option value="rejected">
                  Rejected
                </option>

                <option value="selected">
                  Selected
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
              APPLICATION DIRECTORY
          ================================================== */}

          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden mt-4">

            <div className="px-5 sm:px-6 py-5 border-b border-slate-200">

              <h3 className="font-serif text-2xl font-medium">
                Application directory
              </h3>

              <p className="text-xs text-slate-400 mt-1">
                {filteredApplications.length} application
                {filteredApplications.length ===
                1
                  ? ""
                  : "s"} shown
              </p>

            </div>


            {/* LOADING */}

            {loading ? (

              <div className="p-14 text-center text-sm text-slate-400">
                Loading applications...
              </div>

            ) : filteredApplications.length ===
              0 ? (

              <div className="p-14 text-center">

                <div className="mx-auto h-12 w-12 rounded-2xl bg-[#f7f7f5] flex items-center justify-center text-slate-400">
                  —
                </div>

                <p className="text-sm font-medium mt-4">
                  No applications found
                </p>

                <p className="text-xs text-slate-400 mt-1">
                  Applications will appear here when
                  candidates apply for jobs.
                </p>

              </div>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full min-w-[1100px]">

                  <thead>

                    <tr className="border-b border-slate-100">

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Candidate
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Job
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Applied
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        AI Score
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Status
                      </th>

                      <th className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-400">
                        Action
                      </th>

                    </tr>

                  </thead>


                  <tbody>

                    {filteredApplications.map(
                      (application) => (

                        <tr
                          key={
                            application.id
                          }
                          className="border-b border-slate-100 last:border-0 hover:bg-[#fbfbfa] transition"
                        >

                          {/* CANDIDATE */}

                          <td className="px-6 py-5">

                            <div className="flex items-center gap-3">

                              <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-sm font-semibold text-slate-600">

                                {(
                                  application.candidate_name ||
                                  "C"
                                )
                                  .charAt(
                                    0
                                  )
                                  .toUpperCase()}

                              </div>

                              <div>

                                <p className="text-sm font-medium text-slate-800">
                                  {application.candidate_name ||
                                    "Unknown candidate"}
                                </p>

                                <p className="text-xs text-slate-400 mt-0.5">
                                  {application.candidate_email ||
                                    "No email"}
                                </p>

                                <p className="text-[11px] text-slate-400 mt-0.5">
                                  Application #
                                  {
                                    application.id
                                  }
                                </p>

                              </div>

                            </div>

                          </td>


                          {/* JOB */}

                          <td className="px-6 py-5">

                            <p className="text-sm font-medium text-slate-700">
                              {application.job_title ||
                                "Unknown job"}
                            </p>

                            <p className="text-xs text-slate-400 mt-1">
                              Job #
                              {application.job_id ||
                                "—"}
                            </p>

                          </td>


                          {/* APPLIED */}

                          <td className="px-6 py-5 text-sm text-slate-500">

                            {formatDate(
                              application.applied_at ||
                                application.created_at
                            )}

                          </td>


                          {/* AI SCORE */}

                          <td className="px-6 py-5">

                            {application.ai_score !==
                              null &&
                            application.ai_score !==
                              undefined ? (

                              <span className="inline-flex items-center gap-2">

                                <span className="text-sm font-semibold text-slate-700">
                                  {
                                    application.ai_score
                                  }
                                </span>

                                <span className="text-xs text-slate-400">
                                  / 100
                                </span>

                              </span>

                            ) : (

                              <span className="text-xs text-slate-400">
                                Not evaluated
                              </span>

                            )}

                          </td>


                          {/* STATUS */}

                          <td className="px-6 py-5">

                            <span
                              className={`inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-medium ${getStatusClass(
                                application.status
                              )}`}
                            >
                              {formatStatus(
                                application.status
                              )}
                            </span>

                          </td>


                          {/* ACTION */}

                          <td className="px-6 py-5">

                            <button
                              onClick={() =>
                                setSelectedApplication(
                                  application
                                )
                              }
                              className="text-sm font-medium text-slate-800 hover:text-black"
                            >
                              View
                            </button>

                          </td>

                        </tr>

                      )
                    )}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        </div>

      </main>


      {/* =====================================================
          APPLICATION DETAILS MODAL
      ====================================================== */}

      {selectedApplication && (

        <div
          className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px] px-4 flex items-center justify-center"
          onClick={() =>
            setSelectedApplication(
              null
            )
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
                  Recruitment record
                </p>

                <h3 className="font-serif text-3xl font-medium mt-1">
                  Application details
                </h3>

              </div>

              <button
                onClick={() =>
                  setSelectedApplication(
                    null
                  )
                }
                className="h-9 w-9 rounded-xl hover:bg-slate-100 text-xl text-slate-400"
              >
                ×
              </button>

            </div>


            {/* BODY */}

            <div className="p-6 overflow-y-auto">

              {/* CANDIDATE */}

              <div className="flex items-center gap-4 mb-7">

                <div className="h-16 w-16 rounded-2xl bg-slate-100 flex items-center justify-center text-xl font-semibold text-slate-600">

                  {(
                    selectedApplication.candidate_name ||
                    "C"
                  )
                    .charAt(0)
                    .toUpperCase()}

                </div>

                <div className="min-w-0">

                  <h4 className="text-xl font-medium truncate">
                    {selectedApplication.candidate_name ||
                      "Unknown candidate"}
                  </h4>

                  <p className="text-sm text-slate-500 mt-1 truncate">
                    {selectedApplication.candidate_email ||
                      "No email"}
                  </p>

                  <p className="text-xs text-slate-400 mt-1">
                    Application #
                    {selectedApplication.id}
                  </p>

                </div>

              </div>


              {/* DETAILS */}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Candidate ID
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {formatValue(
                      selectedApplication.candidate_id
                    )}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Job ID
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {formatValue(
                      selectedApplication.job_id
                    )}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4 md:col-span-2">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Job
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {formatValue(
                      selectedApplication.job_title
                    )}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Application status
                  </p>

                  <span
                    className={`inline-flex mt-2 px-2.5 py-1.5 rounded-lg text-xs font-medium ${getStatusClass(
                      selectedApplication.status
                    )}`}
                  >
                    {formatStatus(
                      selectedApplication.status
                    )}
                  </span>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    AI score
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {selectedApplication.ai_score !==
                      null &&
                    selectedApplication.ai_score !==
                      undefined
                      ? `${selectedApplication.ai_score} / 100`
                      : "Not evaluated"}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Applied on
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {formatDate(
                      selectedApplication.applied_at ||
                        selectedApplication.created_at
                    )}
                  </p>

                </div>


                <div className="bg-[#f7f7f5] rounded-2xl p-4">

                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    Resume
                  </p>

                  <p className="text-sm font-medium mt-2">
                    {selectedApplication.resume_filename ||
                      "Not available"}
                  </p>

                </div>


                {selectedApplication.cover_letter && (

                  <div className="bg-[#f7f7f5] rounded-2xl p-4 md:col-span-2">

                    <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">
                      Cover letter
                    </p>

                    <p className="text-sm text-slate-600 mt-2 leading-7 whitespace-pre-wrap">
                      {
                        selectedApplication.cover_letter
                      }
                    </p>

                  </div>

                )}

              </div>

            </div>


            {/* FOOTER */}

            <div className="px-6 py-4 bg-[#f7f7f5] border-t border-slate-200 flex justify-end">

              <button
                onClick={() =>
                  setSelectedApplication(
                    null
                  )
                }
                className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium hover:bg-slate-50"
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}