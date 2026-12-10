import { useState } from "react";
import { useRouter } from "next/router";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function Home() {
  const router = useRouter();

  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const openLogin = () => {
    setError("");
    setEmail("");
    setPassword("");
    setShowLogin(true);
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Invalid email or password");
      }

      const user = data.user;

      if (!user || !user.role) {
        throw new Error("Invalid user information received.");
      }

      localStorage.setItem("hiremind_user", JSON.stringify(user));

      setShowLogin(false);

      // Role-based redirection
      if (user.role === "admin") {
        router.push("/dashboard");
      } else if (user.role === "candidate") {
        router.push("/candidate-dashboard");
      } else {
        setError("Dashboard not available for this user role.");
      }
    } catch (err) {
      setError(err.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#171717]">

      {/* Navigation */}
      <header className="border-b border-[#e8e8e8] bg-[#fafafa]">
        <nav className="max-w-7xl mx-auto px-6 lg:px-10 h-[76px] flex items-center justify-between">

          {/* Logo */}
          <div
            onClick={() => router.push("/")}
            className="flex items-center gap-3 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-lg bg-[#171717] text-white flex items-center justify-center">
              <span className="font-semibold text-sm">H</span>
            </div>

            <div>
              <h1 className="font-semibold text-[17px] tracking-[-0.02em]">
                HireMind AI
              </h1>

              <p className="text-[9px] text-[#777] tracking-[0.16em] uppercase">
                Intelligent Recruitment
              </p>
            </div>
          </div>

          {/* Navigation */}
          <div className="hidden md:flex items-center gap-8 text-[14px] text-[#555]">
            <a href="#platform" className="hover:text-black transition">
              Platform
            </a>

            <a href="#process" className="hover:text-black transition">
              Process
            </a>

            <a href="#about" className="hover:text-black transition">
              About
            </a>
          </div>

          {/* Login */}
          <button
            type="button"
            onClick={openLogin}
            className="px-5 py-2.5 rounded-lg bg-[#171717] text-white text-sm font-medium hover:bg-[#2d2d2d] transition"
          >
            Sign in
          </button>
        </nav>
      </header>

      {/* Hero */}
      <main>
        <section className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="min-h-[620px] flex items-center">
            <div className="max-w-4xl">

              {/* Small Label */}
              <div className="flex items-center gap-3 mb-8">
                <div className="w-8 h-px bg-blue-600" />

                <span className="text-xs font-medium tracking-[0.18em] uppercase text-[#666]">
                  AI-powered recruitment
                </span>
              </div>

              {/* Heading */}
              <h2 className="font-serif text-5xl md:text-6xl lg:text-[76px] leading-[1.02] tracking-[-0.035em] font-medium max-w-4xl">
                Better hiring
                <br />
                <span className="text-[#777] italic font-normal">
                  starts with better intelligence.
                </span>
              </h2>

              {/* Description */}
              <p className="mt-8 max-w-2xl text-[17px] md:text-[19px] leading-[1.7] text-[#666] font-normal">
                HireMind AI helps organizations discover,
                evaluate and hire the right talent through
                intelligent resume screening, skill matching
                and structured interviews.
              </p>

              {/* CTA */}
              <div className="flex items-center gap-4 mt-10">
                <button
                  type="button"
                  onClick={openLogin}
                  className="px-6 py-3.5 rounded-lg bg-[#171717] text-white text-sm font-medium hover:bg-[#2d2d2d] transition"
                >
                  Get started
                  <span className="ml-3">→</span>
                </button>

                <a
                  href="#process"
                  className="px-6 py-3.5 rounded-lg border border-[#d9d9d9] text-sm font-medium text-[#333] hover:bg-white transition"
                >
                  See how it works
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Thin divider */}
        <div className="border-t border-[#e8e8e8]" />

        {/* Platform */}
        <section
          id="platform"
          className="max-w-7xl mx-auto px-6 lg:px-10 py-24"
        >
          <div className="grid lg:grid-cols-3 gap-16">
            <div>
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-blue-600">
                The platform
              </p>

              <h3 className="mt-4 font-serif text-3xl md:text-4xl font-medium tracking-tight">
                One system.
                <br />
                Every hiring stage.
              </h3>
            </div>

            <div className="lg:col-span-2 grid md:grid-cols-2 gap-x-12 gap-y-12">
              <PlatformItem
                number="01"
                title="Resume Intelligence"
                text="Extract relevant candidate information from resumes and identify skills, education and experience."
              />

              <PlatformItem
                number="02"
                title="Candidate Matching"
                text="Compare candidate profiles with job requirements to identify the most suitable applicants."
              />

              <PlatformItem
                number="03"
                title="Interview Workflow"
                text="Manage shortlisted candidates and organize interview schedules from a centralized platform."
              />

              <PlatformItem
                number="04"
                title="AI Evaluation"
                text="Use AI-assisted interviews and evaluation results to support informed recruitment decisions."
              />
            </div>
          </div>
        </section>

        {/* Process */}
        <section id="process" className="border-y border-[#e8e8e8] bg-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-24">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-blue-600">
                The process
              </p>

              <h3 className="mt-4 text-3xl md:text-4xl font-semibold tracking-tight">
                From application
                <br />
                to hiring decision.
              </h3>
            </div>

            <div className="grid md:grid-cols-5 mt-16 border-t border-[#ddd]">
              <ProcessStep
                number="01"
                title="Apply"
                text="Candidate applies for an available position."
              />

              <ProcessStep
                number="02"
                title="Screen"
                text="Resume information is analyzed."
              />

              <ProcessStep
                number="03"
                title="Match"
                text="Skills are compared with job requirements."
              />

              <ProcessStep
                number="04"
                title="Interview"
                text="Shortlisted candidates are interviewed."
              />

              <ProcessStep
                number="05"
                title="Decide"
                text="HR makes the final recruitment decision."
              />
            </div>
          </div>
        </section>

        {/* About */}
        <section
          id="about"
          className="max-w-7xl mx-auto px-6 lg:px-10 py-24"
        >
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            <div>
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-blue-600">
                About HireMind AI
              </p>

              <h3 className="mt-4 text-3xl md:text-4xl font-semibold tracking-tight">
                Recruitment designed
                <br />
                for the modern workplace.
              </h3>
            </div>

            <div>
              <p className="text-lg leading-relaxed text-[#666]">
                HireMind AI is an intelligent recruitment and
                employee support platform that connects
                candidates, recruiters, administrators and
                employees through a centralized system.
              </p>

              <p className="mt-6 text-lg leading-relaxed text-[#666]">
                By combining structured recruitment workflows
                with AI-assisted screening and evaluation,
                the platform helps reduce repetitive manual
                work and makes candidate assessment more
                organized.
              </p>

              <button
                type="button"
                onClick={openLogin}
                className="mt-8 text-sm font-medium text-[#171717] border-b border-[#171717] pb-1 hover:text-blue-600 hover:border-blue-600 transition"
              >
                Access HireMind AI →
              </button>
            </div>
          </div>
        </section>
      </main>

  {/* Footer */}
  <footer className="border-t border-[#e8e8e8] bg-white">
    <div className="max-w-7xl mx-auto px-6 lg:px-10 py-8 flex flex-col md:flex-row justify-between gap-4">

      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-md bg-[#171717] text-white flex items-center justify-center text-xs font-semibold">
          H
        </div>

        <span className="text-sm font-semibold">HireMind AI</span>
      </div>

      <p className="text-xs text-[#888]">
        Intelligent Recruitment & Employee Support Platform
      </p>

      <p className="text-xs text-[#999]">© 2026 HireMind AI</p>
    </div>
  </footer>

  {/* Login Modal */}
  {showLogin && (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-5">
      <div className="w-full max-w-[420px] bg-white rounded-2xl shadow-2xl">

        {/* Modal Header */}
        <div className="px-7 pt-7 flex justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-blue-600 font-medium">
              HireMind AI
            </p>

            <h3 className="mt-2 text-2xl font-semibold tracking-tight">
              Sign in
            </h3>

            <p className="mt-1 text-sm text-[#777]">
              Access your account
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowLogin(false)}
            className="text-[#999] hover:text-black text-2xl"
          >
            ×
          </button>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="px-7 py-7">
          {error && (
            <div className="mb-5 px-4 py-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm">
              {error}
            </div>
          )}

          <div className="mb-5">
            <label className="block text-sm font-medium text-[#444] mb-2">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="w-full px-4 py-3 rounded-lg border border-[#ddd] bg-[#fafafa] outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-[#444] mb-2">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full px-4 py-3 rounded-lg border border-[#ddd] bg-[#fafafa] outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-lg bg-[#171717] text-white text-sm font-medium hover:bg-[#2d2d2d] disabled:opacity-50 transition"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        {/* Register Option */}
        <div className="px-7 pb-7 text-center">
          <p className="text-sm text-gray-500">
            Don't have an account?{" "}
            <button
              type="button"
              onClick={() => router.push("/register")}
              className="text-blue-600 font-medium hover:underline"
            >
              Register
            </button>
          </p>
        </div>
      </div>
    </div>
  )}
</div>
);
}

/* Platform Item */
function PlatformItem({ number, title, text }) {
  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="text-xs text-blue-600 font-medium">{number}</span>
        <div className="h-px flex-1 bg-[#e5e5e5]" />
      </div>

      <h4 className="mt-5 text-lg font-semibold">{title}</h4>

      <p className="mt-3 text-sm leading-relaxed text-[#777]">{text}</p>
    </div>
  );
}

/* Process Step */
function ProcessStep({ number, title, text }) {
  return (
    <div className="py-7 pr-6 border-b md:border-b-0 md:border-r border-[#ddd] last:border-r-0">
      <p className="text-xs text-blue-600 font-medium">{number}</p>

      <h4 className="mt-4 font-semibold">{title}</h4>

      <p className="mt-2 text-sm leading-relaxed text-[#777]">{text}</p>
    </div>
  );
}