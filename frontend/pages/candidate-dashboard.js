
import { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";

const initialJobs = [
  { id: 1, title: "Frontend Developer", company: "TechNova Solutions", location: "Ahmedabad", type: "Full Time", salary: "₹3–5 LPA", skills: ["React", "JavaScript", "CSS"], match: 94 },
  { id: 2, title: "Python Developer", company: "CodeSphere", location: "Remote", type: "Full Time", salary: "₹4–7 LPA", skills: ["Python", "Django", "SQL"], match: 89 },
  { id: 3, title: "Web Developer Intern", company: "DigitalWorks", location: "Ahmedabad", type: "Internship", salary: "₹10,000/month", skills: ["HTML", "CSS", "JavaScript"], match: 86 },
  { id: 4, title: "Full Stack Developer", company: "Innovate Labs", location: "Remote", type: "Full Time", salary: "₹5–8 LPA", skills: ["React", "Node.js", "MongoDB"], match: 82 },
  { id: 5, title: "Software Developer", company: "NextGen Systems", location: "Surat", type: "Full Time", salary: "₹3–6 LPA", skills: ["Java", "SQL", "Spring Boot"], match: 78 },
];

const navItems = [
  ["overview", "Overview"],
  ["jobs", "Find Jobs"],
  ["applications", "Applications"],
  ["saved", "Saved Jobs"],
  ["resume", "Resume"],
  ["ai", "AI Resume"],
  ["interviews", "Interviews"],
  ["notifications", "Notifications"],
  ["profile", "My Profile"],
  ["settings", "Settings"],
];

const box = {
  background: "#ffffff",
  border: "1px solid #e8e8e5",
  borderRadius: "12px",
  padding: "22px",
};

const muted = { color: "#777777", fontSize: "13px" };

const primary = {
  background: "#171717",
  color: "#ffffff",
  border: "1px solid #171717",
  borderRadius: "7px",
  padding: "11px 17px",
  fontSize: "12px",
  cursor: "pointer",
};

const secondary = {
  background: "#ffffff",
  color: "#171717",
  border: "1px solid #dededb",
  borderRadius: "7px",
  padding: "10px 15px",
  fontSize: "12px",
  cursor: "pointer",
};

const field = {
  width: "100%",
  boxSizing: "border-box",
  padding: "11px 12px",
  borderRadius: "7px",
  border: "1px solid #dededb",
  background: "#ffffff",
  color: "#171717",
  outline: "none",
  fontSize: "13px",
};

function Card({ children, style = {} }) {
  return <div style={{ ...box, ...style }}>{children}</div>;
}

function Title({ eyebrow, title, description }) {
  return (
    <div style={{ marginBottom: "25px" }}>
      {eyebrow && (
        <p style={{ fontSize: "10px", color: "#315efb", letterSpacing: "0.16em", textTransform: "uppercase", marginBottom: "12px" }}>
          {eyebrow}
        </p>
      )}
      <h1 style={{ fontFamily: "Georgia, serif", fontWeight: 400, fontSize: "32px", letterSpacing: "-1px", margin: "0 0 8px" }}>
        {title}
      </h1>
      {description && <p style={muted}>{description}</p>}
    </div>
  );
}

function Stat({ label, value, detail }) {
  return (
    <Card>
      <p style={{ ...muted, margin: 0 }}>{label}</p>
      <p style={{ fontSize: "30px", fontWeight: 500, margin: "15px 0 5px" }}>{value}</p>
      <p style={{ color: "#999", fontSize: "11px" }}>{detail}</p>
    </Card>
  );
}

export default function CandidateDashboard() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [jobs] = useState(initialJobs);
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [resumeName, setResumeName] = useState("");
  const [search, setSearch] = useState("");
  const [filterLocation, setFilterLocation] = useState("");
  const [filterType, setFilterType] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    education: "",
    experience: "",
    role: "",
    skills: "",
    objective: "",
  });
  const [settings, setSettings] = useState({
    emailAlerts: true,
    jobAlerts: true,
    publicProfile: true,
  });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("hiremind_user");

    if (!storedUser) {
      window.location.href = "/";
      return;
    }

    try {
      const parsed = JSON.parse(storedUser);
      if (parsed.role !== "candidate") {
        window.location.href = "/";
        return;
      }

      setUser(parsed);
      setProfile((p) => ({
        ...p,
        name: parsed.name || parsed.full_name || "",
        email: parsed.email || "",
      }));

      const load = (key, setter) => {
        try {
          const value = localStorage.getItem(key);
          if (value) setter(JSON.parse(value));
        } catch {}
      };

      load("hm_candidate_profile", setProfile);
      load("hm_candidate_applications", setApplications);
      load("hm_candidate_saved", setSavedJobs);
      load("hm_candidate_notifications", setNotifications);
      load("hm_candidate_interviews", setInterviews);
      load("hm_candidate_settings", setSettings);

      setResumeName(localStorage.getItem("hm_candidate_resume") || "");
      setLoaded(true);
    } catch {
      window.location.href = "/";
    }
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("hm_candidate_profile", JSON.stringify(profile));
    localStorage.setItem("hm_candidate_applications", JSON.stringify(applications));
    localStorage.setItem("hm_candidate_saved", JSON.stringify(savedJobs));
    localStorage.setItem("hm_candidate_notifications", JSON.stringify(notifications));
    localStorage.setItem("hm_candidate_interviews", JSON.stringify(interviews));
    localStorage.setItem("hm_candidate_settings", JSON.stringify(settings));
  }, [loaded, profile, applications, savedJobs, notifications, interviews, settings]);

  if (!user || !loaded) return null;

  const displayName =
    profile.name || user.name || user.full_name || user.email?.split("@")[0] || "Candidate";
  const firstName = displayName.split(" ")[0];

  const profileFields = [
    profile.name, profile.email, profile.phone, profile.location,
    profile.education, profile.role, profile.skills, profile.objective,
  ];

  const completion = Math.round(
    (profileFields.filter((x) => String(x || "").trim()).length / profileFields.length) * 100
  );

  const unread = notifications.filter((n) => !n.read).length;
  const shortlistCount = applications.filter((a) => a.status === "Shortlisted").length;
  const interviewCount = applications.filter((a) => a.status === "Interview Scheduled").length;

  const filteredJobs = jobs.filter((job) => {
    const text = `${job.title} ${job.company} ${job.skills.join(" ")}`.toLowerCase();
    return text.includes(search.toLowerCase()) &&
      (!filterLocation || job.location === filterLocation) &&
      (!filterType || job.type === filterType);
  });

  const notify = (title, message) => {
    setNotifications((old) => [
      { id: Date.now(), title, message, date: new Date().toLocaleString(), read: false },
      ...old,
    ]);
  };

  const apply = (job) => {
    if (applications.some((a) => a.jobId === job.id)) {
      alert("You have already applied for this job.");
      return;
    }

    setApplications((old) => [
      {
        id: Date.now(),
        jobId: job.id,
        title: job.title,
        company: job.company,
        location: job.location,
        date: new Date().toLocaleDateString(),
        status: "Applied",
      },
      ...old,
    ]);

    notify("Application Submitted", `Your application for ${job.title} has been recorded.`);
    alert("Application submitted!");
  };

  const toggleSave = (job) => {
    if (savedJobs.some((j) => j.id === job.id)) {
      setSavedJobs((old) => old.filter((j) => j.id !== job.id));
    } else {
      setSavedJobs((old) => [job, ...old]);
    }
  };

  const uploadResume = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      alert("Please select a PDF file.");
      e.target.value = "";
      return;
    }

    setResumeName(file.name);
    localStorage.setItem("hm_candidate_resume", file.name);
    notify("Resume Selected", file.name);
    alert("Resume selected successfully.");
  };

  const saveProfile = () => {
    localStorage.setItem("hm_candidate_profile", JSON.stringify(profile));
    notify("Profile Updated", "Your profile has been saved.");
    alert("Profile saved!");
  };

  const saveSettings = () => {
    localStorage.setItem("hm_candidate_settings", JSON.stringify(settings));
    alert("Settings saved!");
  };

  const JobCard = ({ job }) => {
    const saved = savedJobs.some((j) => j.id === job.id);
    const applied = applications.some((a) => a.jobId === job.id);

    return (
      <Card style={{ marginBottom: "14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "15px" }}>
          <div>
            <h3 style={{ fontSize: "18px", margin: "0 0 7px" }}>{job.title}</h3>
            <p style={muted}>{job.company} · {job.location}</p>
          </div>
          <button onClick={() => toggleSave(job)} style={{ border: "none", background: "none", cursor: "pointer", fontSize: "22px", color: saved ? "#315efb" : "#777" }}>
            {saved ? "♥" : "♡"}
          </button>
        </div>

        <div style={{ display: "flex", gap: "15px", flexWrap: "wrap", margin: "14px 0", fontSize: "12px", color: "#666" }}>
          <span>{job.type}</span><span>{job.salary}</span>
          <span style={{ color: "#315efb" }}>{job.match}% Match</span>
        </div>

        <div style={{ display: "flex", gap: "7px", flexWrap: "wrap", marginBottom: "18px" }}>
          {job.skills.map((skill) => (
            <span key={skill} style={{ border: "1px solid #e5e5e5", borderRadius: "20px", padding: "5px 9px", fontSize: "11px", color: "#555" }}>
              {skill}
            </span>
          ))}
        </div>

        <button disabled={applied} onClick={() => apply(job)} style={{ ...primary, opacity: applied ? 0.5 : 1 }}>
          {applied ? "Applied ✓" : "Apply Now →"}
        </button>
      </Card>
    );
  };

  const Overview = () => (
    <>
      <div style={{ padding: "18px 0 28px" }}>
        <p style={{ color: "#315efb", fontSize: "10px", letterSpacing: "0.16em", textTransform: "uppercase", marginBottom: "15px" }}>
          Candidate workspace
        </p>
        <h1 style={{ fontFamily: "Georgia, serif", fontWeight: 400, fontSize: "42px", letterSpacing: "-1.5px", lineHeight: 1.15, margin: 0 }}>
          Welcome back, {firstName}.
        </h1>
        <p style={{ color: "#777", marginTop: "12px", fontSize: "14px" }}>
          Your next opportunity starts here.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: "14px", marginBottom: "28px" }}>
        <Stat label="Applications" value={applications.length} detail="Jobs you've applied for" />
        <Stat label="Shortlisted" value={shortlistCount} detail="Applications shortlisted" />
        <Stat label="Interviews" value={interviewCount} detail="Interview opportunities" />
        <Stat label="Profile strength" value={`${completion}%`} detail="Complete your profile" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: "14px", marginBottom: "30px" }}>
        <Card>
          <p style={{ color: "#315efb", fontSize: "10px", letterSpacing: "0.12em" }}>PROFILE</p>
          <h2 style={{ fontFamily: "Georgia, serif", fontWeight: 400, fontSize: "24px" }}>Build a stronger profile.</h2>
          <p style={muted}>Complete your details to help recruiters understand your experience.</p>
          <div style={{ height: "5px", background: "#ededed", borderRadius: "10px", margin: "20px 0" }}>
            <div style={{ height: "5px", width: `${completion}%`, background: "#315efb", borderRadius: "10px" }} />
          </div>
          <p style={{ fontSize: "12px", marginBottom: "16px" }}>{completion}% complete</p>
          <button style={primary} onClick={() => setActiveTab("profile")}>Complete Profile →</button>
        </Card>

        <Card>
          <p style={{ color: "#315efb", fontSize: "10px", letterSpacing: "0.12em" }}>RESUME</p>
          <h2 style={{ fontFamily: "Georgia, serif", fontWeight: 400, fontSize: "24px" }}>Your experience, presented well.</h2>
          <p style={muted}>{resumeName || "You haven't selected a resume yet."}</p>
          <div style={{ marginTop: "22px" }}>
            <button style={secondary} onClick={() => setActiveTab("resume")}>Manage Resume →</button>
          </div>
        </Card>
      </div>

      <Title eyebrow="Recommended opportunities" title="Jobs worth exploring." description="Explore current sample opportunities." />
      {jobs.slice(0, 3).map((job) => <JobCard key={job.id} job={job} />)}
      <button style={{ ...secondary, marginBottom: "30px" }} onClick={() => setActiveTab("jobs")}>Explore all jobs →</button>

      <Title eyebrow="Application activity" title="Your recent applications." />
      {applications.length === 0 ? (
        <Card>
          <p style={muted}>No applications yet. Your next step could start with a job search.</p>
          <button style={primary} onClick={() => setActiveTab("jobs")}>Browse Jobs →</button>
        </Card>
      ) : applications.slice(0, 5).map((app) => (
        <Card key={app.id} style={{ marginBottom: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
            <div><strong>{app.title}</strong><p style={muted}>{app.company} · {app.date}</p></div>
            <span style={{ fontSize: "12px", color: "#315efb" }}>{app.status}</span>
          </div>
        </Card>
      ))}
    </>
  );

  const JobsPage = () => (
    <>
      <Title eyebrow="Career opportunities" title="Find your next role." description="Search opportunities and discover roles that match your skills." />
      <Card style={{ marginBottom: "18px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: "12px" }}>
          <input style={field} placeholder="Job title, company, skill..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select style={field} value={filterLocation} onChange={(e) => setFilterLocation(e.target.value)}>
            <option value="">All Locations</option><option>Ahmedabad</option><option>Remote</option><option>Surat</option>
          </select>
          <select style={field} value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="">All Job Types</option><option>Full Time</option><option>Internship</option>
          </select>
        </div>
      </Card>
      <p style={{ ...muted, marginBottom: "15px" }}>{filteredJobs.length} opportunities found</p>
      {filteredJobs.map((job) => <JobCard key={job.id} job={job} />)}
      {filteredJobs.length === 0 && <Card>No jobs match your search.</Card>}
    </>
  );

  const ApplicationsPage = () => (
    <>
      <Title eyebrow="Career activity" title="My applications." description="Follow the progress of every application." />
      {applications.length === 0 ? (
        <Card><p style={muted}>You haven't applied to any jobs yet.</p><button style={primary} onClick={() => setActiveTab("jobs")}>Find Jobs →</button></Card>
      ) : applications.map((app) => (
        <Card key={app.id} style={{ marginBottom: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
            <div><h3 style={{ margin: "0 0 7px" }}>{app.title}</h3><p style={muted}>{app.company} · {app.location}</p><p style={muted}>Applied: {app.date}</p></div>
            <span style={{ color: "#315efb", fontSize: "12px" }}>{app.status}</span>
          </div>
        </Card>
      ))}
    </>
  );

  const SavedPage = () => (
    <>
      <Title eyebrow="Your shortlist" title="Saved jobs." description="Keep track of roles you want to apply for." />
      {savedJobs.length === 0 ? (
        <Card><p style={muted}>No saved jobs yet. Save interesting opportunities from Find Jobs.</p><button style={primary} onClick={() => setActiveTab("jobs")}>Explore Jobs →</button></Card>
      ) : savedJobs.map((job) => <JobCard key={job.id} job={job} />)}
    </>
  );

  const ResumePage = () => (
    <>
      <Title eyebrow="Professional profile" title="My resume." description="Keep your resume ready for new opportunities." />
      <Card style={{ marginBottom: "18px" }}>
        <h3 style={{ fontSize: "17px" }}>Resume document</h3>
        <p style={muted}>{resumeName || "No PDF selected yet."}</p>
        <div style={{ border: "1px dashed #d6d6d6", borderRadius: "10px", padding: "30px", textAlign: "center", marginTop: "20px" }}>
          <p style={{ fontSize: "28px" }}>＋</p>
          <p style={muted}>Choose your resume PDF file</p>
          <label style={{ ...primary, display: "inline-block", marginTop: "10px" }}>
            {resumeName ? "Replace Resume" : "Select PDF"}
            <input type="file" accept=".pdf,application/pdf" hidden onChange={uploadResume} />
          </label>
        </div>
        {resumeName && <p style={{ color: "#315efb", fontSize: "12px", marginTop: "15px" }}>Selected: {resumeName}</p>}
      </Card>
      <Card>
        <h3 style={{ fontSize: "17px" }}>Resume guidelines</h3>
        <ul style={{ ...muted, lineHeight: 2, paddingLeft: "20px" }}>
          <li>Keep your resume clear and concise.</li>
          <li>Highlight skills relevant to the role.</li>
          <li>Include projects and internships.</li>
          <li>Use measurable achievements wherever possible.</li>
        </ul>
        <button style={secondary} onClick={() => setActiveTab("ai")}>Resume Analysis →</button>
      </Card>
    </>
  );

  const AIPage = () => (
    <>
      <Title eyebrow="Intelligent career assistant" title="Resume intelligence." description="Get sample insights to improve your professional profile." />
      <Card style={{ marginBottom: "18px" }}>
        <h3>Resume Analysis</h3>
        <p style={muted}>{resumeName || "Upload a resume to get started."}</p>
        <button style={primary} onClick={() => {
          if (!resumeName) {
            alert("Please select a resume in the Resume section first.");
            setActiveTab("resume");
          } else {
            alert("Demo analysis: Resume score 75/100. Real AI analysis is not connected yet.");
          }
        }}>Analyze Resume →</button>
      </Card>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: "14px" }}>
        <Card><p style={muted}>Sample Resume Score</p><h2 style={{ fontFamily: "Georgia,serif", fontSize: "32px", fontWeight: 400 }}>75 / 100</h2></Card>
        <Card><p style={muted}>Recommended Skills</p><h2 style={{ fontFamily: "Georgia,serif", fontSize: "24px", fontWeight: 400 }}>Git · APIs · Communication</h2></Card>
      </div>
      <Card style={{ marginTop: "18px" }}>
        <h3>Suggested improvements</h3>
        <ul style={{ ...muted, lineHeight: 2, paddingLeft: "20px" }}>
          <li>Highlight relevant technical skills.</li>
          <li>Add measurable results to project descriptions.</li>
          <li>Customize your resume for each job.</li>
          <li>Include links to GitHub and portfolio projects.</li>
        </ul>
      </Card>
      <p style={{ color: "#999", fontSize: "11px", marginTop: "12px" }}>Sample analysis only. AI backend is not connected.</p>
    </>
  );

  const InterviewsPage = () => (
    <>
      <Title eyebrow="Recruitment timeline" title="Interviews." description="Your upcoming interview information." />
      {interviews.length === 0 ? (
        <Card><h3>No interviews scheduled.</h3><p style={muted}>Interview schedules will appear here when available.</p></Card>
      ) : interviews.map((item) => (
        <Card key={item.id} style={{ marginBottom: "12px" }}>
          <h3>{item.role}</h3><p style={muted}>{item.company}</p>
          <p style={{ marginTop: "12px" }}>Date: {item.date}</p><p>Time: {item.time}</p>
        </Card>
      ))}
    </>
  );

  const NotificationsPage = () => (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
        <Title eyebrow="Updates" title="Notifications." description="Stay informed about your activity." />
        {notifications.length > 0 && <button style={secondary} onClick={() => setNotifications((old) => old.map((n) => ({ ...n, read: true })))}>Mark all read</button>}
      </div>
      {notifications.length === 0 ? (
        <Card><p style={muted}>You have no notifications.</p></Card>
      ) : notifications.map((n) => (
        <Card key={n.id} style={{ marginBottom: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
            <strong>{n.title}</strong>
            {!n.read && <span style={{ color: "#315efb", fontSize: "11px" }}>NEW</span>}
          </div>
          <p style={muted}>{n.message}</p><p style={{ color: "#999", fontSize: "10px" }}>{n.date}</p>
        </Card>
      ))}
    </>
  );

  const ProfilePage = () => (
    <>
      <Title eyebrow="Personal information" title="Your profile." description="Manage the information recruiters see about you." />
      <Card>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "15px" }}>
          {[
            ["name", "Full Name"], ["email", "Email Address"], ["phone", "Phone Number"],
            ["location", "Location"], ["education", "Education"], ["experience", "Experience"],
            ["role", "Preferred Role"],
          ].map(([key, label]) => (
            <div key={key}>
              <label style={{ fontSize: "11px", color: "#777", display: "block", marginBottom: "7px" }}>{label}</label>
              <input style={field} value={profile[key] || ""} onChange={(e) => setProfile((p) => ({ ...p, [key]: e.target.value }))} />
            </div>
          ))}
        </div>
        <div style={{ marginTop: "15px" }}>
          <label style={{ fontSize: "11px", color: "#777", display: "block", marginBottom: "7px" }}>Skills (comma separated)</label>
          <input style={field} value={profile.skills} onChange={(e) => setProfile((p) => ({ ...p, skills: e.target.value }))} placeholder="React, Python, SQL..." />
        </div>
        <div style={{ marginTop: "15px" }}>
          <label style={{ fontSize: "11px", color: "#777", display: "block", marginBottom: "7px" }}>Career Objective</label>
          <textarea style={{ ...field, minHeight: "110px" }} value={profile.objective} onChange={(e) => setProfile((p) => ({ ...p, objective: e.target.value }))} />
        </div>
        <button style={{ ...primary, marginTop: "18px" }} onClick={saveProfile}>Save Profile</button>
      </Card>
    </>
  );

  const SettingsPage = () => (
    <>
      <Title eyebrow="Preferences" title="Settings." description="Control your candidate account preferences." />
      <Card>
        {[
          ["emailAlerts", "Email Notifications", "Receive updates about recruitment activity."],
          ["jobAlerts", "Job Alerts", "Receive notifications about new opportunities."],
          ["publicProfile", "Profile Visibility", "Allow recruiters to discover your profile."],
        ].map(([key, title, description]) => (
          <div key={key} style={{ display: "flex", justifyContent: "space-between", gap: "15px", alignItems: "center", padding: "17px 0", borderBottom: "1px solid #eeeeee" }}>
            <div><strong style={{ fontSize: "13px" }}>{title}</strong><p style={muted}>{description}</p></div>
            <input type="checkbox" checked={settings[key]} onChange={(e) => setSettings((s) => ({ ...s, [key]: e.target.checked }))} />
          </div>
        ))}
        <button style={{ ...primary, marginTop: "20px" }} onClick={saveSettings}>Save Settings</button>
      </Card>
    </>
  );

  const pageMap = {
    overview: <Overview />,
    jobs: <JobsPage />,
    applications: <ApplicationsPage />,
    saved: <SavedPage />,
    resume: <ResumePage />,
    ai: <AIPage />,
    interviews: <InterviewsPage />,
    notifications: <NotificationsPage />,
    profile: <ProfilePage />,
    settings: <SettingsPage />,
  };

  return (
    <AdminLayout role="candidate">
      <div style={{ color: "#171717" }}>

        {/* CANDIDATE NAVIGATION */}
        <div style={{ borderBottom: "1px solid #e7e7e4", marginBottom: "30px", overflowX: "auto" }}>
          <div style={{ display: "flex", gap: "5px", minWidth: "max-content" }}>
            {navItems.map(([id, label]) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                style={{
                  border: "none",
                  background: "transparent",
                  padding: "13px 14px",
                  fontSize: "12px",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  color: activeTab === id ? "#171717" : "#777",
                  borderBottom: activeTab === id ? "2px solid #315efb" : "2px solid transparent",
                  fontWeight: activeTab === id ? 600 : 400,
                }}
              >
                {label}
                {id === "notifications" && unread > 0 && ` (${unread})`}
              </button>
            ))}
          </div>
        </div>

        {pageMap[activeTab]}
      </div>
    </AdminLayout>
  );
}
