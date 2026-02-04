import React, { useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import PlacementPrediction from "../components/PlacementPrediction";
import { CalendarDays, BookOpen, FileText, UserCircle, Bell, TrendingUp, Briefcase, GraduationCap, Settings, LogOut } from "lucide-react";
import { timetable } from "../data/timetableData";
import { FaHome } from "react-icons/fa";

export default function StudentDashboard() {
  const [showPrediction, setShowPrediction] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  // HARDCODED PROGRESS: Update these values manually to change the progress displayed on the dashboard
  const [syllabusProgress] = useState({
    "India Studies": 40,
    "Statistical Signal Processing": 35,
    "Advanced Optimization Algorithms": 37,
    "Emerging Comm. Technologies": 36
  });

  // Get today's schedule
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const todaysClasses = timetable[today] || [];

  // Extract unique subjects for today
  const todaysSubjects = Array.from(new Set(todaysClasses.map(cls => cls.subject))).sort();


  return (
    <DashboardLayout title="Student Dashboard" showTitle={false} logoSize="h-28">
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
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                    <UserCircle className="w-9 h-9 text-gray-700 cursor-pointer group-hover:text-blue-600 transition-all duration-300 relative z-10" />
                  </button>

                  {/* Dropdown Menu */}
                  {isProfileOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)}></div>
                      <div className="absolute right-0 mt-2 w-56 bg-white/90 backdrop-blur-md rounded-xl shadow-2xl border border-white/20 z-20 overflow-hidden transform transition-all duration-200 origin-top-right">
                        <div className="px-4 py-3 border-b border-gray-100">
                          <p className="text-sm font-semibold text-gray-900">Student Name</p>
                          <p className="text-xs text-gray-500">student@vnit.ac.in</p>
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
          {/* ML Placement Prediction - Main Feature */}
          <div className="bg-gradient-to-br from-blue-600 to-purple-600 shadow-lg rounded-2xl p-6 text-white md:col-span-2 xl:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold">ML Placement Prediction</h2>
                <p className="text-white/80 text-sm">AI-powered career insights</p>
              </div>
            </div>
            <p className="text-white/90 mb-4">
              Get personalized placement predictions based on your academic profile using our ML model trained on historical data.
            </p>
            <ul className="text-sm text-white/80 mb-4 space-y-1">
              <li>✓ Eligible company predictions</li>
              <li>✓ Expected CTC range</li>
              <li>✓ Placement probability</li>
              <li>✓ Download detailed report</li>
            </ul>
            <button
              onClick={() => setShowPrediction(true)}
              className="w-full bg-white text-blue-600 px-4 py-3 rounded-lg font-semibold hover:bg-blue-50 transition flex items-center justify-center gap-2"
            >
              <TrendingUp className="w-5 h-5" />
              Start Prediction
            </button>
          </div>

          {/* Timetable */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-blue-600" /> Today's Schedule ({today})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <tbody>
                  {todaysClasses.length === 0 ? (
                    <tr key="empty">
                      <td colSpan="2" className="text-center py-4 text-gray-500 italic">
                        No classes scheduled for today
                      </td>
                    </tr>
                  ) : (
                    todaysClasses.map((cls, index) => (
                      <tr key={index} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                        <td className="py-3 pl-2 align-top">
                          {/* Line 1: Time | Slot | Course Code */}
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="font-semibold text-gray-800 text-sm whitespace-nowrap">{cls.time}</span>
                            <span className="text-gray-300">|</span>
                            <span className="text-xs font-bold text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full whitespace-nowrap">Slot {cls.slot}</span>
                            <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full whitespace-nowrap">{cls.courseCode}</span>
                          </div>
                          {/* Line 2: Subject */}
                          <div className="font-medium text-gray-700 text-sm mb-1">
                            {cls.subject}
                          </div>
                          {/* Line 3: Room */}
                          <div className="text-xs text-gray-500 flex items-center gap-1">
                            <span>{cls.room}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-2 align-top text-right whitespace-nowrap">
                          <span className="text-sm font-semibold text-gray-600">{cls.professor}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Syllabus Tracking */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-green-600" /> Daily Syllabus Progress
            </h2>
            <div className="space-y-4">
              {todaysSubjects.length === 0 ? (
                <p className="text-gray-500 text-sm italic py-2">No classes today to track progress for.</p>
              ) : (
                todaysSubjects.map((subject, index) => {
                  const progress = syllabusProgress[subject] || 0;

                  return (
                    <div key={index}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-gray-700 truncate pr-2">{subject}</span>
                        <span className="font-bold text-blue-600">{progress}%</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="relative w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="absolute h-full bg-green-500 rounded-full transition-all duration-300"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Assignments */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <FileText className="w-5 h-5 text-orange-600" /> Pending Assignments
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-gray-400 text-xs border-b border-gray-100">
                    <th className="py-2 pl-2 font-medium">Assignment</th>
                    <th className="py-2 pr-2 font-medium text-right">Deadline</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                    <td className="py-3 pl-2 align-top">
                      <span className="font-semibold text-gray-800 text-sm">Statistical Signal Processing</span>
                    </td>
                    <td className="py-3 pr-2 align-top text-right whitespace-nowrap">
                      <span className="text-sm font-medium text-red-500 bg-red-50 px-2 py-1 rounded-full">Feb 5</span>
                    </td>
                  </tr>
                  <tr className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                    <td className="py-3 pl-2 align-top">
                      <span className="font-semibold text-gray-800 text-sm">Advanced Optimization Algorithms</span>
                    </td>
                    <td className="py-3 pr-2 align-top text-right whitespace-nowrap">
                      <span className="text-sm font-medium text-orange-600 bg-orange-50 px-2 py-1 rounded-full">Before MidSem</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <button className="mt-3 w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition">
              Submit Assignment
            </button>
          </div>

          {/* Upcoming Placements */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-purple-600" /> Upcoming Drives
            </h2>
            <div className="space-y-3">
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">Amdocs</h3>
                    <p className="text-sm text-gray-600">Software Engineering Associate</p>
                  </div>
                  <span className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded">Feb 10</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Eligibility: CGPA ≥ 7.0</p>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">UBS</h3>
                    <p className="text-sm text-gray-600">Software Engineer</p>
                  </div>
                  <span className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded">Feb 15</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Eligibility: CGPA ≥ 6.5</p>
              </div>
            </div>
          </div>

          {/* Academic Summary */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-600" /> Academic Summary
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-indigo-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-indigo-600">Y.Y</p>
                <p className="text-xs text-gray-600">Current CGPA</p>
              </div>
              <div className="bg-green-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-green-600">ZZ%</p>
                <p className="text-xs text-gray-600">Attendance</p>
              </div>
              <div className="bg-yellow-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-yellow-600">8</p>
                <p className="text-xs text-gray-600">Semester</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-purple-600">0</p>
                <p className="text-xs text-gray-600">Backlogs</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showPrediction && (
        <PlacementPrediction onClose={() => setShowPrediction(false)} />
      )}
    </DashboardLayout>
  );
}
