import React, { useState, useEffect } from "react";
import DashboardLayout from "../components/DashboardLayout";
import AttendanceCapture from "../components/AttendanceCapture";
import { CalendarDays, Users, FileText, UserCircle, Bell, ClipboardList, BookOpen, Clock, Settings, LogOut, CheckCircle2 } from "lucide-react";
import { FaHome } from "react-icons/fa";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

export default function ProfessorDashboard() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showAttendance, setShowAttendance] = useState(false);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Fetch attendance records on mount
  useEffect(() => {
    fetchAttendanceRecords();
  }, []);

  const fetchAttendanceRecords = async () => {
    try {
      const response = await fetch(`${API_BASE}/attendance/records`);
      const data = await response.json();
      if (data.success) {
        setAttendanceRecords(data.records || []);
      }
    } catch (error) {
      console.error('Error fetching attendance records:', error);
    } finally {
      setLoadingRecords(false);
    }
  };

  return (
    <DashboardLayout title="Professor Dashboard" showTitle={false} logoSize="h-28">
      {/* Bell Ring Animation Styles */}
      <style>{`
@keyframes bellRing {
  0 %, 100 % { transform: rotate(0deg); }
  10 %, 30 % { transform: rotate(-15deg); }
  20 %, 40 % { transform: rotate(15deg); }
  50 % { transform: rotate(-10deg); }
  60 % { transform: rotate(10deg); }
  70 % { transform: rotate(-5deg); }
  80 % { transform: rotate(5deg); }
}
        .bell - icon:hover {
  animation: bellRing 0.6s ease -in -out;
  color: #fbbf24!important;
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
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                    <UserCircle className="w-9 h-9 text-gray-700 cursor-pointer group-hover:text-emerald-600 transition-all duration-300 relative z-10" />
                  </button>

                  {/* Dropdown Menu */}
                  {isProfileOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)}></div>
                      <div className="absolute right-0 mt-2 w-56 bg-white/90 backdrop-blur-md rounded-xl shadow-2xl border border-white/20 z-20 overflow-hidden transform transition-all duration-200 origin-top-right">
                        <div className="px-4 py-3 border-b border-gray-100">
                          <p className="text-sm font-semibold text-gray-900">Dr. Professor Name</p>
                          <p className="text-xs text-gray-500">professor@vnit.ac.in</p>
                        </div>
                        <ul className="py-1">
                          <li>
                            <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 flex items-center gap-2 transition-colors">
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
          {/* Quick Actions */}
          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg rounded-2xl p-6 text-white md:col-span-2 xl:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <ClipboardList className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Quick Actions</h2>
                <p className="text-white/80 text-sm">Manage your classes</p>
              </div>
            </div>
            <div className="space-y-2">
              <button
                onClick={() => setShowAttendance(true)}
                className="w-full bg-white/20 hover:bg-white/30 px-4 py-3 rounded-lg font-medium transition text-left">
                📝 Take Attendance
              </button>
              <button className="w-full bg-white/20 hover:bg-white/30 px-4 py-3 rounded-lg font-medium transition text-left">
                📊 Upload Grades
              </button>
              <button className="w-full bg-white/20 hover:bg-white/30 px-4 py-3 rounded-lg font-medium transition text-left">
                📚 Add Course Material
              </button>
            </div>
          </div>

          {/* Today's Schedule */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-blue-600" /> Today's Classes
            </h2>
            <ul className="text-gray-600 space-y-2">
              <li className="flex justify-between items-center py-2 border-b">
                <span>10:00 - Subject 1</span>
                <span className="text-sm text-gray-500">2nd Year</span>
              </li>
              <li className="flex justify-between items-center py-2 border-b">
                <span>11:00 - Subject 2</span>
                <span className="text-sm text-gray-500">3rd Year</span>
              </li>
              <li className="flex justify-between items-center py-2">
                <span>2:00 - Lab Session</span>
                <span className="text-sm text-gray-500">3rd Year</span>
              </li>
              <li className="flex justify-between items-center py-2">
                <span>4:00 - Lab Session</span>
                <span className="text-sm text-gray-500">2nd Year</span>
              </li>
            </ul>
          </div>

          {/* Pending Tasks */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <FileText className="w-5 h-5 text-orange-600" /> Pending Tasks
            </h2>
            <ul className="text-gray-600 space-y-2">
              <li className="flex justify-between items-center py-2 border-b">
                <span>Grade Assignment 2</span>
                <span className="text-sm text-red-500">Due Dec 21</span>
              </li>
              <li className="flex justify-between items-center py-2 border-b">
                <span>Prepare Lecture 10</span>
                <span className="text-sm text-orange-500">Due Dec 23</span>
              </li>
              <li className="flex justify-between items-center py-2">
                <span>PhD Committee Meet</span>
                <span className="text-sm text-yellow-600">Jan 05</span>
              </li>
            </ul>
          </div>

          {/* Class Statistics */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-600" /> Class Statistics
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-purple-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-purple-600">123</p>
                <p className="text-xs text-gray-600">Total Students/Class</p>
              </div>
              <div className="bg-green-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-green-600">75%</p>
                <p className="text-xs text-gray-600">Avg Attendance</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-blue-600">2</p>
                <p className="text-xs text-gray-600">Courses</p>
              </div>
              <div className="bg-yellow-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-yellow-600">5</p>
                <p className="text-xs text-gray-600">Pending Evals</p>
              </div>
            </div>
          </div>

          {/* Course Progress */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-green-600" /> Course Progress
            </h2>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Topic 1</span>
                  <span className="text-gray-500">70%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-blue-500 rounded-full" style={{ width: '70%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Topic 2</span>
                  <span className="text-gray-500">55%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-yellow-500 rounded-full" style={{ width: '55%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Topic 3</span>
                  <span className="text-gray-500">80%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-green-500 rounded-full" style={{ width: '80%' }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Attendance History */}
          <div className="bg-white shadow-md rounded-2xl p-4 md:col-span-2 xl:col-span-1">
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" /> Attendance History
            </h2>
            {loadingRecords ? (
              <p className="text-gray-500 text-sm">Loading...</p>
            ) : attendanceRecords.length === 0 ? (
              <p className="text-gray-500 text-sm">No attendance records yet</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {attendanceRecords.slice(0, 5).map((record, index) => (
                  <div
                    key={index}
                    onClick={() => setSelectedRecord(record)}
                    className="border border-gray-200 rounded-lg p-3 hover:bg-emerald-50 hover:border-emerald-300 transition cursor-pointer"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold text-gray-800">{record.date}</span>
                      <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                        {record.total_present} Present
                      </span>
                    </div>
                    <div className="text-xs text-gray-600">
                      <p className="truncate">
                        {record.students.slice(0, 3).map(s => s.name).join(', ')}
                        {record.students.length > 3 && ` + ${record.students.length - 3} more`}
                      </p>
                    </div>
                    <p className="text-xs text-emerald-600 mt-1">Click to view all →</p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Attendance Modal */}
      {showAttendance && (
        <AttendanceCapture onClose={() => {
          setShowAttendance(false);
          fetchAttendanceRecords(); // Refresh records when modal closes
        }} />
      )}

      {/* Attendance Details Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-4 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-white">Attendance Details</h3>
                <p className="text-emerald-100 text-sm">{selectedRecord.date} - {selectedRecord.total_present} Students Present</p>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                className="text-white hover:bg-white/20 rounded-lg p-2 transition"
              >
                <Users className="w-6 h-6" />
              </button>
            </div>

            {/* Student List */}
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <div className="space-y-2">
                {selectedRecord.students.map((student, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center p-3 bg-gray-50 hover:bg-emerald-50 rounded-lg transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold">
                        {idx + 1}
                      </div>
                      <span className="font-medium text-gray-800">{student.name}</span>
                    </div>
                    <span className="text-sm text-gray-600 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-emerald-600" />
                      {student.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-50 px-6 py-4 flex justify-end">
              <button
                onClick={() => setSelectedRecord(null)}
                className="px-6 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
