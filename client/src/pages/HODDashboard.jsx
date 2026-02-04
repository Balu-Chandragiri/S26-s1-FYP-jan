import React, { useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { Users, FileText, UserCircle, Bell, Building, TrendingUp, ClipboardCheck, Calendar, Settings, LogOut } from "lucide-react";
import { FaHome } from "react-icons/fa";

export default function HODDashboard() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <DashboardLayout title="HOD Dashboard" showTitle={false} logoSize="h-28">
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
                    className="focus:outline-none group relative"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                    <UserCircle className="w-9 h-9 text-gray-700 cursor-pointer group-hover:text-amber-600 transition-all duration-300 relative z-10" />
                  </button>

                  {/* Dropdown Menu */}
                  {isProfileOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)}></div>
                      <div className="absolute right-0 mt-2 w-56 bg-white/90 backdrop-blur-md rounded-xl shadow-2xl border border-white/20 z-20 overflow-hidden transform transition-all duration-200 origin-top-right">
                        <div className="px-4 py-3 border-b border-gray-100">
                          <p className="text-sm font-semibold text-gray-900">Dr. HOD Name</p>
                          <p className="text-xs text-gray-500">hod@vnit.ac.in</p>
                        </div>
                        <ul className="py-1">
                          <li>
                            <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-600 flex items-center gap-2 transition-colors">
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
          {/* Department Overview */}
          <div className="bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg rounded-2xl p-6 text-white md:col-span-2 xl:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Building className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Department Overview</h2>
                <p className="text-white/80 text-sm">Electronics and Communication Engineering</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="bg-white/20 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold">50</p>
                <p className="text-xs text-white/80">Faculty</p>
              </div>
              <div className="bg-white/20 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold">500</p>
                <p className="text-xs text-white/80">Students</p>
              </div>
              <div className="bg-white/20 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold">18</p>
                <p className="text-xs text-white/80">Dept. Courses</p>
              </div>
              <div className="bg-white/20 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold">12</p>
                <p className="text-xs text-white/80">Labs</p>
              </div>
            </div>
          </div>

          {/* Pending Approvals */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-orange-600" /> Pending Approvals
            </h2>
            <ul className="text-gray-600 space-y-2">
              <li className="flex justify-between items-center py-2 border-b">
                <span>Course Outline - ECL-XXX</span>
                <span className="text-sm text-red-500">Urgent</span>
              </li>
              <li className="flex justify-between items-center py-2 border-b">
                <span>Lab Equipment Request</span>
                <span className="text-sm text-orange-500">Pending</span>
              </li>
              <li className="flex justify-between items-center py-2">
                <span>Leave Application - Prof. Roy</span>
                <span className="text-sm text-yellow-600">Review</span>
              </li>
            </ul>
            <button className="mt-3 w-full bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition">
              View All Requests
            </button>
          </div>

          {/* Department Tasks */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" /> Department Tasks
            </h2>
            <ul className="text-gray-600 space-y-2">
              <li className="flex justify-between items-center py-2 border-b">
                <span>Department Budget</span>
                <span className="text-sm text-red-500">Due Jan 02</span>
              </li>
              <li className="flex justify-between items-center py-2 border-b">
                <span>Faculty Hiring</span>
                <span className="text-sm text-orange-500">Due Jan 10</span>
              </li>
              <li className="flex justify-between items-center py-2">
                <span>Curriculum Review</span>
                <span className="text-sm text-yellow-600">Due Jan 15</span>
              </li>
            </ul>
          </div>

          {/* Faculty Performance */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" /> Faculty Performance
            </h2>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Teaching Feedback</span>
                  <span className="text-gray-500">85%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-green-500 rounded-full" style={{ width: '85%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Research Output</span>
                  <span className="text-gray-500">72%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-blue-500 rounded-full" style={{ width: '72%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Student Results</span>
                  <span className="text-gray-500">78%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-yellow-500 rounded-full" style={{ width: '78%' }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-purple-600" /> Upcoming Events
            </h2>
            <div className="space-y-3">
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">Faculty Meeting</h3>
                    <p className="text-sm text-gray-600">Department Review</p>
                  </div>
                  <span className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded">Dec 20</span>
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">Board Meeting</h3>
                    <p className="text-sm text-gray-600">Annual Planning</p>
                  </div>
                  <span className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded">Dec 28</span>
                </div>
              </div>
            </div>
          </div>

          {/* Department Stats */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" /> Quick Stats
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-indigo-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-indigo-600">92%</p>
                <p className="text-xs text-gray-600">Placement Rate</p>
              </div>
              <div className="bg-green-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-green-600">4.2</p>
                <p className="text-xs text-gray-600">Avg Rating</p>
              </div>
              <div className="bg-yellow-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-yellow-600">15</p>
                <p className="text-xs text-gray-600">Publications</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-purple-600">₹2.5Cr</p>
                <p className="text-xs text-gray-600">Research Grants</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
