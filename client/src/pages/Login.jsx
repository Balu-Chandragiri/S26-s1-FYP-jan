import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { FaHome, FaUserGraduate, FaChalkboardTeacher, FaUserTie, FaUserShield, FaUserCog } from "react-icons/fa";

const ROLES = [
  { key: "Student", title: "Student", path: "/student", color: "from-cyan-500 via-blue-500 to-indigo-500", icon: FaUserGraduate },
  { key: "Professor", title: "Professor", path: "/professor", color: "from-emerald-400 via-teal-500 to-green-600", icon: FaChalkboardTeacher },
  { key: "HOD", title: "Head of Department", path: "/hod", color: "from-amber-400 via-orange-500 to-red-500", icon: FaUserTie },
  { key: "Dean", title: "Dean", path: "/dean", color: "from-fuchsia-500 via-purple-500 to-pink-500", icon: FaUserShield },
  { key: "Admin", title: "Admin", path: "/admin", color: "from-slate-500 via-gray-700 to-black", icon: FaUserCog },
];

export default function Login() {
  const nav = useNavigate();
  const { login } = useAuth();

  const params = new URLSearchParams(window.location.search);
  const mode = (params.get('mode') || 'login').toLowerCase();

  function choose(roleKey, path) {
    // Go to auth form with selected role and mode
    nav(`/auth?mode=${mode}&role=${encodeURIComponent(roleKey)}&next=${encodeURIComponent(path)}`);
  }

  const [hovered, setHovered] = useState(null);

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Animations */}
      <style>{`
        @keyframes particleFloat {
          0% { transform: translateY(0px) }
          50% { transform: translateY(-10px) }
          100% { transform: translateY(0px) }
        }
        @keyframes shineMove {
          0% { transform: translateX(-120%) rotate(15deg); opacity: 0 }
          20% { opacity: .25 }
          80% { opacity: .25 }
          100% { transform: translateX(120%) rotate(15deg); opacity: 0 }
        }
        @keyframes slideUp {
          0% { opacity: 0; transform: translateY(24px) scale(.98) }
          100% { opacity: 1; transform: translateY(0) scale(1) }
        }
      `}</style>

      {/* Particles layer */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0" style={{
        backgroundImage:
          "radial-gradient(2px 2px at 20% 30%, rgba(255,255,255,.25) 50%, transparent 50%)," +
          "radial-gradient(2px 2px at 80% 60%, rgba(255,255,255,.18) 50%, transparent 50%)," +
          "radial-gradient(3px 3px at 50% 80%, rgba(255,255,255,.12) 50%, transparent 50%)",
        backgroundRepeat: "no-repeat",
        animation: "particleFloat 6s ease-in-out infinite",
      }} />

      {/* Header with logo */}
      <header className="bg-white py-4 border-b z-10">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <a href="/" className="inline-block">
            <img
              className="h-24 w-auto object-contain"
              src="https://vnit.ac.in/wp-content/uploads/2024/09/logo.png"
              alt="VNIT Nagpur"
              onError={(e) => {
                try {
                  if (e?.target) {
                    e.target.style.display = 'none';
                    if (e.target.nextSibling && e.target.nextSibling.style) {
                      e.target.nextSibling.style.display = 'flex';
                    }
                  }
                } catch {}
              }}
            />
            <div className="h-16 w-16 bg-blue-600 rounded-lg hidden items-center justify-center text-white font-bold text-2xl">
              VNIT
            </div>
          </a>
          {/* Home button */}
          <a href="/" className="inline-flex items-center gap-2 text-gray-700 hover:text-blue-600 border border-gray-300 rounded-full px-4 py-2 bg-white hover:bg-gray-50 transition">
            <FaHome /> Home
          </a>
        </div>
      </header>



      {/* Content with glassmorphism cards */}
      <div className="flex-1 bg-gradient-to-br from-indigo-950 via-purple-900 to-slate-900">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <h2 className="text-3xl font-bold text-white mb-2">Select your role</h2>
          <p className="text-slate-300 mb-8">Choose how you want to sign in to continue.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {ROLES.map((r, idx) => {
              const Icon = r.icon;
              return (
                <button
                  key={r.key}
                  onMouseEnter={() => setHovered(r.key)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => choose(r.key, r.path)}
                  style={{ animation: 'slideUp .6s ease forwards', animationDelay: `${idx * 120}ms`, opacity: 0 }}
                  className="group relative overflow-hidden rounded-3xl p-[2px] transition-all hover:scale-[1.07] hover:-rotate-[1deg] will-change-transform"
                >
                  {/* Animated gradient border */}
                  <div className={`absolute inset-0 bg-gradient-to-r ${r.color} blur-lg opacity-70 group-hover:opacity-95 transition-opacity`}></div>
                  <div className="relative rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-xl">
                    <div className="p-8 h-44 flex items-center justify-center">
                      <div className="text-center">
                        <div className="mx-auto mb-4 h-16 w-16 rounded-3xl bg-white/20 border border-white/20 flex items-center justify-center text-white shadow-inner group-hover:scale-125 transition-transform">
                          <Icon size={26} />
                        </div>
                        <h3 className="text-xl font-semibold text-white tracking-wide drop-shadow-sm">{r.title}</h3>
                        <p className="mt-2 text-sm text-slate-200/90">Click to continue</p>
                      </div>
                    </div>
                    {/* Subtle moving gradient overlay */}
                    <div className={`pointer-events-none absolute -inset-1 bg-gradient-to-r ${r.color} opacity-0 group-hover:opacity-20 transition-opacity`}></div>
                    {/* Shine sweep on hover */}
                    <div
                      aria-hidden
                      style={{
                        animation: hovered === r.key ? 'shineMove 1.2s linear' : 'none'
                      }}
                      className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-white/0 via-white/30 to-white/0"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
