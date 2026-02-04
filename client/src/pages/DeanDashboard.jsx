import React, { useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { Users, FileText, UserCircle, Bell, Building2, TrendingUp, Award, Calendar, BookOpen, Settings, LogOut } from "lucide-react";
import { FaHome } from "react-icons/fa";

export default function DeanDashboard() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <DashboardLayout title="Dean Dashboard" showTitle={false} logoSize="h-28">
      {/* Bell Ring Animation Styles */}
      <style>{`
        @keyframes bellRing {
          0%, 100% { transform: rotate(0deg); }
          10%, 30% { transform: rotate(-15deg); }
          20%, 40% { transform: rotate(15deg); }
          50% { transform: rotate(-10deg); }
          60% { transform: rotate(10deg); }
          70% { transform: rotate(-5deg); }
          80% { transform: rotate(5deg); }
        }
        .bell-icon:hover {
          animation: bellRing 0.6s ease-in-out;
          color: #fbbf24 !important;
        }
      `}</style>
      {/* Zoom Effect Wrapper */}
      <div className="transform scale-[1.02] origin-top transition-transform duration-300">
        <header className="bg-white py-4 border-b z-50 mb-6 rounded-xl shadow-sm relative">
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
                  } catch { }
                }}
              />
              <div className="h-16 w-16 bg-blue-600 rounded-lg hidden items-center justify-center text-white font-bold text-2xl">
                VNIT
              </div>
            </a>
            <div className="flex items-center gap-4">
              <a href="/" className="inline-flex items-center gap-2 text-gray-700 hover:text-blue-600 border border-gray-300 rounded-full px-4 py-2 bg-white hover:bg-gray-50 transition">
                <FaHome /> Home
              </a>
              <div className="flex items-center gap-3 border-l pl-4 ml-2 relative">
                <Bell className="bell-icon w-9 h-9 text-gray-600 cursor-pointer transition-colors" />

                {/* Profile Dropdown Container */}
                <div className="relative">
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="focus:outline-none"
                  >
                    <UserCircle className="w-9 h-9 text-gray-700 cursor-pointer hover:text-blue-600 transition-colors" />
                  </button>

                  {/* Dropdown Menu */}
                  {isProfileOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)}></div>
                      <div className="absolute right-0 mt-2 w-56 bg-white/90 backdrop-blur-md rounded-xl shadow-2xl border border-white/20 z-20 overflow-hidden transform transition-all duration-200 origin-top-right">
                        <div className="px-4 py-3 border-b border-gray-100">
                          <p className="text-sm font-semibold text-gray-900">Dr. Dean Name</p>
                          <p className="text-xs text-gray-500">dean@vnit.ac.in</p>
                        </div>
                        <ul className="py-1">
                          <li>
                            <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 flex items-center gap-2 transition-colors">
                              <Settings className="w-4 h-4" />
                              Profile Settings
                            </button>
                          </li>
                          <li>
                            <button
                              onClick={() => window.location.href = '/'}
                              className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                            >
                              <LogOut className="w-4 h-4" />
                              Log Out
                            </button>
                          </li>
                        </ul>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {/* Institution Overview */}
          <div className="bg-gradient-to-br from-fuchsia-500 to-purple-600 shadow-lg rounded-2xl p-6 text-white md:col-span-2 xl:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Institution Overview</h2>
                <p className="text-white/80 text-sm">Academic Year 2025-26</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="bg-white/20 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold">8</p>
                <p className="text-xs text-white/80">Departments</p>
              </div>
              <div className="bg-white/20 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold">400+</p>
                <p className="text-xs text-white/80">Faculty</p>
              </div>
              <div className="bg-white/20 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold">4000</p>
                <p className="text-xs text-white/80">Students</p>
              </div>
              <div className="bg-white/20 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold">95%</p>
                <p className="text-xs text-white/80">Placement</p>
              </div>
            </div>
          </div>

          {/* Pending Decisions */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <FileText className="w-5 h-5 text-purple-600" /> Pending Decisions
            </h2>
            <ul className="text-gray-600 space-y-2">
              <li className="flex justify-between items-center py-2 border-b">
                <span>Task 1</span>
                <span className="text-sm text-red-500">Dec 28</span>
              </li>
              <li className="flex justify-between items-center py-2 border-b">
                <span>Task 2</span>
                <span className="text-sm text-orange-500">Jan 03</span>
              </li>
              <li className="flex justify-between items-center py-2">
                <span>Task 3</span>
                <span className="text-sm text-yellow-600">Jan 12</span>
              </li>
            </ul>
            <button className="mt-3 w-full bg-fuchsia-600 text-white px-4 py-2 rounded-lg hover:bg-fuchsia-700 transition">
              Review All
            </button>
          </div>

          {/* Department Performance */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" /> Department Rankings
            </h2>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Computer Science</span>
                  <span className="text-gray-500">#1</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-green-500 rounded-full" style={{ width: '95%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Electronics & Communication</span>
                  <span className="text-gray-500">#2</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-blue-500 rounded-full" style={{ width: '88%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Mechanical</span>
                  <span className="text-gray-500">#3</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-yellow-500 rounded-full" style={{ width: '82%' }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" /> Key Events
            </h2>
            <div className="space-y-3">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">Convocation</h3>
                    <p className="text-sm text-gray-600">Annual Ceremony</p>
                  </div>
                  <span className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded">Jan 15</span>
                </div>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">Tech Fest</h3>
                    <p className="text-sm text-gray-600">Annual Event</p>
                  </div>
                  <span className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded">Feb 10</span>
                </div>
              </div>
            </div>
          </div>

          {/* Awards & Recognition */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-600" /> Recent Achievements
            </h2>
            <ul className="text-gray-600 space-y-2">
              <li className="flex items-center gap-2 py-2 border-b">
                <span className="text-xl">🏆</span>
                <span>NIRF Ranking - Top 44</span>
              </li>

              <li className="flex items-center gap-2 py-2">
                <span className="text-xl">🌟</span>
                <span>Best Placement Award</span>
              </li>
            </ul>
          </div>

          {/* Quick Stats */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" /> Academic Metrics
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-indigo-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-indigo-600">150+</p>
                <p className="text-xs text-gray-600">Programs</p>
              </div>
              <div className="bg-green-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-green-600">₹ZZCr</p>
                <p className="text-xs text-gray-600">Research Fund</p>
              </div>
              <div className="bg-yellow-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-yellow-600">200+</p>
                <p className="text-xs text-gray-600">Publications</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-purple-600">25</p>
                <p className="text-xs text-gray-600">Patents</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
