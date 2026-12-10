import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import AdminLayout from "../components/AdminLayout";

const API = "http://localhost:8000";

function Stat({ label, value, note }) {
  return <div className="bg-white border border-black/10 rounded-xl p-5 md:p-6"><div className="text-[11px] uppercase tracking-[0.12em] text-black/40">{label}</div><div className="mt-3 font-serif text-4xl font-normal tracking-tight">{value}</div><div className="mt-2 text-xs text-black/45">{note}</div></div>;
}

export default function Dashboard() {
  const router = useRouter();
  const [data, setData] = useState({ users: 0, candidates: 0, recruiters: 0, jobs: 0, applications: 0 });

  useEffect(() => {
    const stored = localStorage.getItem("hiremind_user");
    if (!stored) { router.replace("/"); return; }
    try { if (JSON.parse(stored).role !== "admin") router.replace("/"); } catch { router.replace("/"); }

    const load = async () => {
      const requests = ["/admin/users", "/admin/candidates", "/admin/recruiters", "/admin/jobs"];
      try {
        const responses = await Promise.all(requests.map(x => fetch(API + x)));
        const json = await Promise.all(responses.map(r => r.ok ? r.json() : []));
        setData({
          users: json[0].length,
          candidates: json[1].length,
          recruiters: json[2].length,
          jobs: json[3].length,
          applications: json[3].reduce((sum, j) => sum + Number(j.application_count || 0), 0),
        });
      } catch (e) { console.error(e); }
    };
    load();
  }, [router]);

  const actions = [
    ["Users", "Manage accounts, roles and access", "/users"],
    ["Candidates", "Review candidate profiles and activity", "/candidates"],
    ["Jobs", "Create and manage open positions", "/jobs"],
    ["Reports", "Review recruitment performance", "/reports"],
  ];

  return <AdminLayout title="Dashboard" description="A concise view of recruitment activity across the HireMind AI platform.">
    <section className="grid grid-cols-2 xl:grid-cols-5 gap-3 md:gap-4">
      <Stat label="Users" value={data.users} note="Registered accounts" />
      <Stat label="Candidates" value={data.candidates} note="Candidate profiles" />
      <Stat label="Recruiters" value={data.recruiters} note="Recruiter accounts" />
      <Stat label="Jobs" value={data.jobs} note="Published positions" />
      <Stat label="Applications" value={data.applications} note="Across available jobs" />
    </section>

    <section className="mt-7 grid grid-cols-1 xl:grid-cols-[1.45fr_.8fr] gap-5">
      <div className="bg-white border border-black/10 rounded-xl p-6 md:p-7">
        <div className="flex items-end justify-between border-b border-black/10 pb-5"><div><h2 className="font-serif text-2xl font-normal">Platform overview</h2><p className="mt-1 text-xs text-black/45">Live counts from the current backend.</p></div><span className="text-[10px] uppercase tracking-[0.15em] text-black/35">Live data</span></div>
        <div className="mt-6 space-y-5">
          {[["Users",data.users,"/users"],["Candidates",data.candidates,"/candidates"],["Recruiters",data.recruiters,"/recruiters"],["Jobs",data.jobs,"/jobs"]].map(([label,value,href]) => <button key={label} onClick={() => router.push(href)} className="w-full text-left group"><div className="flex justify-between text-xs mb-2"><span className="text-black/60">{label}</span><span className="font-medium">{value}</span></div><div className="h-1.5 bg-black/5 rounded-full overflow-hidden"><div className="h-full bg-black rounded-full transition-all" style={{width: `${Math.min(100, Math.max(4, value ? Math.min(value,100) : 0))}%`}} /></div></button>)}
        </div>
      </div>

      <div className="bg-[#111] text-white rounded-xl p-6 md:p-7"><div className="text-[10px] uppercase tracking-[0.18em] text-white/40">Quick access</div><h2 className="mt-3 font-serif text-2xl font-normal">Keep the workflow moving.</h2><div className="mt-6 space-y-2">{actions.map(([label,text,href]) => <button key={href} onClick={() => router.push(href)} className="w-full rounded-lg border border-white/10 px-4 py-3 text-left hover:bg-white/8 transition"><div className="flex items-center justify-between"><span className="text-sm">{label}</span><span className="text-white/45">→</span></div><div className="mt-1 text-[11px] text-white/40">{text}</div></button>)}</div></div>
    </section>

    <section className="mt-5 bg-white border border-black/10 rounded-xl p-6 md:p-7">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3"><div><h2 className="font-serif text-2xl font-normal">Recruitment control center</h2><p className="mt-1 text-xs text-black/45">Use the modules in the sidebar to manage each stage of the platform.</p></div><button onClick={() => router.push("/ai-screening")} className="self-start rounded-md bg-black px-4 py-2.5 text-xs text-white hover:bg-black/80">Open AI Screening →</button></div>
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-px bg-black/10 rounded-lg overflow-hidden"><div className="bg-white p-5"><div className="text-2xl font-serif">01</div><div className="mt-2 text-xs font-medium">Manage</div><div className="mt-1 text-[11px] text-black/45">Users & recruiters</div></div><div className="bg-white p-5"><div className="text-2xl font-serif">02</div><div className="mt-2 text-xs font-medium">Recruit</div><div className="mt-1 text-[11px] text-black/45">Jobs & applications</div></div><div className="bg-white p-5"><div className="text-2xl font-serif">03</div><div className="mt-2 text-xs font-medium">Screen</div><div className="mt-1 text-[11px] text-black/45">AI-assisted matching</div></div><div className="bg-white p-5"><div className="text-2xl font-serif">04</div><div className="mt-2 text-xs font-medium">Decide</div><div className="mt-1 text-[11px] text-black/45">Interviews & reports</div></div></div>
    </section>
  </AdminLayout>;
}
