
import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";

const API = "http://localhost:8000";

const adminNavigation = [
  {
    section: "MAIN",
    items: [
      { name: "Dashboard", path: "/dashboard", icon: "⌂" },
      { name: "Users", path: "/users", icon: "◉" },
      { name: "Candidates", path: "/candidates", icon: "◎" },
      { name: "Recruiters", path: "/recruiters", icon: "◇" },
      { name: "Jobs", path: "/jobs", icon: "▣" },
      { name: "Applications", path: "/applications", icon: "▤" },
      { name: "Interviews", path: "/interviews", icon: "◷" },
    ],
  },
  {
    section: "AI & AUTOMATION",
    items: [
      { name: "AI Screening", path: "/ai-screening", icon: "✦" },
      { name: "AI Agent", path: "/ai-agent", icon: "◆" },
      { name: "Automation", path: "/automation", icon: "↻" },
      { name: "AI Interviews", path: "/ai-interviews", icon: "◈" },
    ],
  },
  {
    section: "MANAGEMENT",
    items: [
      { name: "Employees", path: "/employees", icon: "○" },
      { name: "FAQ", path: "/faq", icon: "?" },
      { name: "Reports", path: "/reports", icon: "▥" },
      { name: "Settings", path: "/settings", icon: "⚙" },
    ],
  },
];

export default function AdminLayout({ children, role = "admin" }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [backendOnline, setBackendOnline] = useState(false);

  const isCandidate = role === "candidate";

  useEffect(() => {
    const storedUser = localStorage.getItem("hiremind_user");

    if (!storedUser) {
      router.replace("/");
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);

      if (parsedUser.role !== role) {
        router.replace("/");
        return;
      }

      setUser(parsedUser);
      checkBackend();
    } catch {
      localStorage.removeItem("hiremind_user");
      router.replace("/");
    }
  }, []);

  const checkBackend = async () => {
    try {
      const response = await fetch(`${API}/docs`);
      setBackendOnline(response.ok);
    } catch {
      setBackendOnline(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("hiremind_user");
    router.replace("/");
  };

  const isActive = (path) => router.pathname === path;

  const pageTitle =
    router.pathname.split("/").filter(Boolean).pop()?.replace(/-/g, " ") || "Dashboard";

  if (!user) {
    return (
      <div className="min-h-screen bg-[#fafaf9] flex items-center justify-center text-sm text-gray-500">
        Loading HireMind AI...
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${
      isCandidate ? "bg-[#fafaf9] text-[#171717]" : "bg-[#f7f7f5] text-[#17191c]"
    }`}>

      {/* ADMIN SIDEBAR */}
      {!isCandidate && (
        <aside className="fixed left-0 top-0 z-40 h-screen w-[250px] bg-[#111315] text-white flex flex-col">
          <div className="px-7 pt-7 pb-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center">
                H
              </div>
              <div>
                <h1 className="text-[17px] font-semibold">HireMind</h1>
                <p className="text-[10px] uppercase tracking-[0.18em] text-white/40">
                  AI Recruitment
                </p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-5">
            {adminNavigation.map((group) => (
              <div key={group.section} className="mb-7">
                <p className="px-3 mb-2 text-[9px] font-semibold tracking-[0.18em] text-white/30">
                  {group.section}
                </p>

                <div className="space-y-1">
                  {group.items.map((item) => (
                    <button
                      key={item.path}
                      onClick={() => router.push(item.path)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-[13px] ${
                        isActive(item.path)
                          ? "bg-white text-[#111315]"
                          : "text-white/60 hover:text-white hover:bg-white/[0.06]"
                      }`}
                    >
                      <span className="w-5 text-center">{item.icon}</span>
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 p-4">
            <div className="flex items-center gap-3 px-2 py-2 mb-2">
              <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-xs">
                {user.email?.charAt(0).toUpperCase() || "A"}
              </div>
              <div className="min-w-0">
                <p className="text-xs text-white">Admin</p>
                <p className="text-[10px] text-white/40 truncate">{user.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 px-2 py-2 mb-2 text-[10px] text-white/40">
              <span className={`w-1.5 h-1.5 rounded-full ${backendOnline ? "bg-emerald-400" : "bg-red-400"}`} />
              {backendOnline ? "System Online" : "Backend Offline"}
            </div>

            <button
              onClick={handleLogout}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-white/60 hover:bg-red-500/10 hover:text-white"
            >
              ↪ Logout
            </button>
          </div>
        </aside>
      )}

      {/* MAIN */}
      <main className={isCandidate ? "min-h-screen" : "ml-[250px] min-h-screen"}>

        {/* HEADER */}
        <header className={`h-[72px] border-b flex items-center justify-between px-6 md:px-10 ${
          isCandidate
            ? "bg-[#fafaf9] border-black/[0.08]"
            : "bg-[#f7f7f5] border-black/[0.06]"
        }`}>
          <div className="flex items-center gap-3">
            {isCandidate && (
              <div className="w-9 h-9 bg-black text-white rounded-lg flex items-center justify-center font-semibold">
                H
              </div>
            )}
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-gray-400">
                {isCandidate ? "HIREMIND AI" : "Administration"}
              </p>
              <h2 className="text-base font-medium capitalize">
                {isCandidate ? "Candidate Portal" : pageTitle}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-medium">{isCandidate ? "Candidate" : "Admin"}</p>
              <p className="text-[10px] text-gray-400">{user.email}</p>
            </div>

            <div className="w-9 h-9 rounded-full bg-black text-white flex items-center justify-center text-xs font-semibold">
              {user.email?.charAt(0).toUpperCase() || "U"}
            </div>

            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg bg-black text-white text-xs hover:bg-[#333] transition"
            >
              Logout ↗
            </button>
          </div>
        </header>

        <section className={isCandidate ? "px-5 py-7 md:px-10" : "p-8"}>
          {children}
        </section>
      </main>
    </div>
  );
}
