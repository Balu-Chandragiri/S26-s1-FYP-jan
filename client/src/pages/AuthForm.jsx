import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { FaHome } from "react-icons/fa";

const ROLE_PATH = {
  Student: "/student",
  Professor: "/professor",
  HOD: "/hod",
  Dean: "/dean",
  Admin: "/admin",
};

const EMAIL_PLACEHOLDERS = [
  "type your email here",
  "student@college.edu",
  "professor@college.edu",
  "you@example.com",
];

export default function AuthForm() {
  const nav = useNavigate();
  const { login } = useAuth();

  const params = new URLSearchParams(window.location.search);
  const role = params.get("role") || "Student";
  const mode = (params.get("mode") || "login").toLowerCase();
  const next = params.get("next") || ROLE_PATH[role] || "/";

  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [error, setError] = useState("");

  const [typed, setTyped] = useState("");
  const [phIndex, setPhIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  
  useEffect(() => {
    const current = EMAIL_PLACEHOLDERS[phIndex];
    let t;
    if (!deleting) {
      if (typed.length < current.length) {
        t = setTimeout(() => setTyped(current.slice(0, typed.length + 1)), 90);
      } else {
        t = setTimeout(() => setDeleting(true), 1200);
      }
    } else {
      if (typed.length > 0) {
        t = setTimeout(() => setTyped(current.slice(0, typed.length - 1)), 55);
      } else {
        t = setTimeout(() => {
          setDeleting(false);
          setPhIndex((i) => (i + 1) % EMAIL_PLACEHOLDERS.length);
        }, 250);
      }
    }
    return () => clearTimeout(t);
  }, [typed, deleting, phIndex]);

  function submit(e) {
    e.preventDefault();
    setError("");
    if (mode === 'register') {
      if (!first || !last) { setError('Please enter your first and last name'); return; }
    }
    if (!email || !pw) { setError('Please enter email and password'); return; }
    if (confirm !== pw) { setError('Passwords do not match'); return; }
    login(email, role);
    nav(next);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      <style>{`
        @keyframes slideUp { 0% { opacity: 0; transform: translateY(24px) scale(.98) } 100% { opacity: 1; transform: translateY(0) scale(1) } }
      `}</style>
      <header className="bg-white py-4 border-b">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <a href="/" className="inline-flex items-center gap-2 text-gray-700 hover:text-blue-600">
            <img className="h-24 w-auto object-contain" src="https://vnit.ac.in/wp-content/uploads/2024/09/logo.png" alt="VNIT Nagpur" />
          </a>
          <a href="/" className="inline-flex items-center gap-2 text-gray-700 hover:text-blue-600"><FaHome /> Home</a>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-4 text-slate-200/90 text-sm text-center">
            Want to pick another role? <a href={`/login?mode=${mode}`} className="underline hover:text-white">Pick a different role</a>
          </div>
          <div className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md p-8 shadow-xl will-change-transform" style={{ animation: 'slideUp .6s ease forwards', opacity: 0 }}>
            <h1 className="text-2xl font-bold text-white mb-2">{mode === 'register' ? 'Register' : 'Sign in'} as {role}</h1>
            <p className="text-slate-200/90 mb-6"></p>
            {error && <div className="mb-4 text-red-300 text-sm">{error}</div>}

            <form onSubmit={submit} className="space-y-4">
              {mode === 'register' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    className="w-full px-4 py-2.5 rounded-lg bg-white/90 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="First name"
                    value={first}
                    onChange={e=>setFirst(e.target.value)}
                    required
                  />
                  <input
                    className="w-full px-4 py-2.5 rounded-lg bg-white/90 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Last name"
                    value={last}
                    onChange={e=>setLast(e.target.value)}
                    required
                  />
                </div>
              )}
              <input
                className="w-full px-4 py-2.5 rounded-lg bg-white/90 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={typed ? `${typed}...` : ""}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input
                className="w-full px-4 py-2.5 rounded-lg bg-white/90 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={mode === 'register' ? 'Create password' : 'Password'}
                type="password"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                required
              />
              <input
                className="w-full px-4 py-2.5 rounded-lg bg-white/90 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Confirm password"
                type="password"
                value={confirm}
                onChange={(e)=>setConfirm(e.target.value)}
                required
              />

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
              >
                {mode === 'register' ? 'Register' : 'Sign in'}
              </button>

              {mode === 'login' ? (
                <div className="mt-4 text-sm text-slate-200/90 flex items-center justify-center gap-8">
                  <a href="/login?mode=register" className="underline hover:text-white">Register</a>
                  <a href="#" className="underline hover:text-white">Forgot password?</a>
                </div>
              ) : (
                <div className="mt-4 text-sm text-slate-200/90 text-center">
                  Already have an account? <a href="/login?mode=login" className="underline hover:text-white">Login</a>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
