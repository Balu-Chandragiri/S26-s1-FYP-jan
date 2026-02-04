import React, { useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { Users, FileText, UserCircle, Bell, Shield, Server, Activity, Settings, Database, AlertTriangle, LogOut } from "lucide-react";
import { FaHome } from "react-icons/fa";

export default function AdminDashboard() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <DashboardLayout title="Admin Dashboard" showTitle={false} logoSize="h-28">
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
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-400 to-gray-600 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                    <UserCircle className="w-9 h-9 text-gray-700 cursor-pointer group-hover:text-slate-700 transition-all duration-300 relative z-10" />
                  </button>

                  {/* Dropdown Menu */}
                  {isProfileOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)}></div>
                      <div className="absolute right-0 mt-2 w-56 bg-white/90 backdrop-blur-md rounded-xl shadow-2xl border border-white/20 z-20 overflow-hidden transform transition-all duration-200 origin-top-right">
                        <div className="px-4 py-3 border-b border-gray-100">
                          <p className="text-sm font-semibold text-gray-900">Admin User</p>
                          <p className="text-xs text-gray-500">admin@vnit.ac.in</p>
                        </div>
                        <ul className="py-1">
                          <li>
                            <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-slate-50 hover:text-slate-700 flex items-center gap-2 transition-colors">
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
          {/* System Status */}
          <div className="bg-gradient-to-br from-slate-600 to-gray-800 shadow-lg rounded-2xl p-6 text-white md:col-span-2 xl:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Server className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold">System Status</h2>
                <p className="text-white/80 text-sm">All systems operational</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="bg-white/20 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-green-400">99.9%</p>
                <p className="text-xs text-white/80">Uptime</p>
              </div>
              <div className="bg-white/20 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold">2.5K</p>
                <p className="text-xs text-white/80">Active Users</p>
              </div>
              <div className="bg-white/20 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold">45ms</p>
                <p className="text-xs text-white/80">Response</p>
              </div>
              <div className="bg-white/20 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold">12TB</p>
                <p className="text-xs text-white/80">Storage</p>
              </div>
            </div>
          </div>

          {/* Pending Tasks */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" /> Admin Tasks
            </h2>
            <ul className="text-gray-600 space-y-2">
              <li className="flex justify-between items-center py-2 border-b">
                <span>User Provisioning (10)</span>
                <span className="text-sm text-red-500">Urgent</span>
              </li>
              <li className="flex justify-between items-center py-2 border-b">
                <span>System Backup</span>
                <span className="text-sm text-orange-500">Dec 23</span>
              </li>
              <li className="flex justify-between items-center py-2">
                <span>Security Audit</span>
                <span className="text-sm text-yellow-600">Jan 06</span>
              </li>
            </ul>
            <button className="mt-3 w-full bg-slate-700 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition">
              View All Tasks
            </button>
          </div>

          {/* User Management */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-600" /> User Statistics
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-purple-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-purple-600">8,500</p>
                <p className="text-xs text-gray-600">Students</p>
              </div>
              <div className="bg-green-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-green-600">450</p>
                <p className="text-xs text-gray-600">Faculty</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-blue-600">120</p>
                <p className="text-xs text-gray-600">Staff</p>
              </div>
              <div className="bg-yellow-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-yellow-600">25</p>
                <p className="text-xs text-gray-600">Admins</p>
              </div>
            </div>
          </div>

          {/* System Health */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <Activity className="w-5 h-5 text-green-600" /> System Health
            </h2>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>CPU Usage</span>
                  <span className="text-gray-500">35%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-green-500 rounded-full" style={{ width: '35%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Memory</span>
                  <span className="text-gray-500">62%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-yellow-500 rounded-full" style={{ width: '62%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Storage</span>
                  <span className="text-gray-500">78%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full">
                  <div className="h-2 bg-orange-500 rounded-full" style={{ width: '78%' }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Security Alerts */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <Shield className="w-5 h-5 text-red-600" /> Security Status
            </h2>
            <div className="space-y-3">
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="font-medium text-green-800">Firewall Active</span>
                </div>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="font-medium text-green-800">SSL Certificates Valid</span>
                </div>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-600" />
                  <span className="font-medium text-yellow-800">3 Failed Login Attempts</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white shadow-md rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <Settings className="w-5 h-5 text-indigo-600" /> Quick Actions
            </h2>
            <div className="space-y-2">
              <button className="w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-3 rounded-lg font-medium transition text-left flex items-center gap-2">
                <Users className="w-4 h-4" /> Manage Users
              </button>
              <button className="w-full bg-green-50 hover:bg-green-100 text-green-700 px-4 py-3 rounded-lg font-medium transition text-left flex items-center gap-2">
                <Database className="w-4 h-4" /> Backup Database
              </button>
              <button className="w-full bg-orange-50 hover:bg-orange-100 text-orange-700 px-4 py-3 rounded-lg font-medium transition text-left flex items-center gap-2">
                <Activity className="w-4 h-4" /> View Logs
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
