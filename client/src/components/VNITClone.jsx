import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaSearch } from "react-icons/fa";
import SocialIcons from "./SocialIcons";
import DepartmentGrid from "./DepartmentGrid";

export default function VNITClone() {
  // Typing + deleting animation for the search bar placeholder
  const placeholders = [
    "Search courses",
    "Search departments",
    "Search events",
    "Search people",
  ];
  const [typed, setTyped] = useState("");
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = placeholders[index];
    let timeout;
    if (!deleting) {
      if (typed.length < current.length) {
        timeout = setTimeout(() => setTyped(current.slice(0, typed.length + 1)), 90);
      } else {
        timeout = setTimeout(() => setDeleting(true), 1200);
      }
    } else {
      if (typed.length > 0) {
        timeout = setTimeout(() => setTyped(current.slice(0, typed.length - 1)), 55);
      } else {
        // keep blank state briefly before starting next word
        timeout = setTimeout(() => {
          setDeleting(false);
          setIndex((i) => (i + 1) % placeholders.length);
        }, 250);
      }
    }
    return () => clearTimeout(timeout);
  }, [typed, deleting, index]);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white py-6 border-b">
        <div className="max-w-7xl mx-auto px-6">
          <div className="relative flex items-center justify-between">
            {/* Logo and Contact Section */}
            <div className="flex flex-col">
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
                {/* Fallback logo */}
                <div className="h-24 w-24 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-3xl" style={{display: 'none'}}>
                  VNIT
                </div>
              </a>
              {/* Contact Info */}
              <div className="flex items-center text-gray-600 text-sm opacity-80 space-x-4 mt-4">
                <div className="flex items-center space-x-1.5">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
                  <span>registrar@vnit.ac.in</span>
                </div>
                <span className="text-gray-400">|</span>
                <div className="flex items-center space-x-1.5">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
                  <span>+91-712-2801001</span>
                </div>
                <span className="text-gray-400">|</span>
                <div className="flex items-center space-x-1.5">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
                  <span>South Ambazari, Nagpur-440010</span>
                </div>
              </div>
            </div>

            {/* Social Media Icons */}
            <div className="flex flex-col items-start ml-12">
              <p className="text-gray-600 text-sm mb-2 font-bold">Follow us on</p>
              <SocialIcons />
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Menu */}
      <nav className="bg-gray-100 border-b">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-center py-3">
            <div className="flex space-x-8">
              <a href="#" className="text-gray-700 hover:text-blue-600 font-medium">Home</a>
              <a href="#" className="text-gray-700 hover:text-blue-600 font-medium">About</a>
              <a href="#" className="text-gray-700 hover:text-blue-600 font-medium">Academics</a>
              <a href="#" className="text-gray-700 hover:text-blue-600 font-medium">Admissions</a>
              <a href="#" className="text-gray-700 hover:text-blue-600 font-medium">Research</a>
            </div>
            <div className="flex items-center space-x-4">
              {/* Search bar */}
              <div className="relative hidden md:block">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  aria-label="Search"
                  placeholder={typed ? `${typed}...` : ""}
                  className="pl-10 pr-4 py-2.5 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-80 lg:w-96 xl:w-[28rem] shadow-sm transition-all"
                />
              </div>
              <a href="/login" className="text-gray-700 hover:text-blue-600 font-medium">Login</a>
              <a href="/login?mode=register" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 font-medium">Register</a>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Main Hero Section */}
          <div className="lg:col-span-3">
            {/* Welcome Hero */}
            <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg overflow-hidden mb-8">
              <div className="absolute inset-0 bg-black bg-opacity-40"></div>
              <div className="relative px-8 py-16 text-white">
                <h2 className="text-4xl font-bold mb-4">Welcome to Smart Campus University</h2>
                <p className="text-xl mb-6">Shaping tomorrow's leaders through innovation, research, and excellence.</p>
                <div className="flex space-x-4">
                  <button className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100">
                    Apply Now
                  </button>
                  <button className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600">
                    Virtual Tour
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Access Boxes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <div className="text-red-600 text-3xl mb-3">🎓</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Admissions</h3>
                <p className="text-gray-600 text-sm mb-4">Apply for undergraduate and graduate programs</p>
                <button className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">
                  Learn More
                </button>
              </div>
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                <div className="text-green-600 text-3xl mb-3">🏛️</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Departments</h3>
                <p className="text-gray-600 text-sm mb-4">Explore our academic departments and programs</p>
                <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                  Explore
                </button>
              </div>
              
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 text-center">
                <div className="text-orange-600 text-3xl mb-3">🔬</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Research</h3>
                <p className="text-gray-600 text-sm mb-4">Cutting-edge research and innovation</p>
                <button className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700">
                  Discover
                </button>
              </div>
            </div>

            {/* Departments Grid */}
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Academic Departments</h3>
              <DepartmentGrid />
            </div>

            {/* Events & Gallery */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Events */}
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Upcoming Events</h3>
                <div className="space-y-4">
                  {[
                    { date: "TBD", title: "PCEMS 2025", type: "Conference" },
                    { date: "TBD", title: "Convocation Day", type: "Graduation" },
                    { date: "TBD", title: "New Student Orientation", type: "Orientation" },
                    { date: "TBD", title: "Departments Gathering", type: "Sports Competition" }
                  ].map((event, index) => (
                    <div key={index} className="flex items-center space-x-4 bg-gray-50 p-4 rounded-lg">
                      <div className="bg-blue-600 text-white px-3 py-2 rounded text-sm font-semibold min-w-[60px] text-center">
                        {event.date}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">{event.title}</h4>
                        <p className="text-sm text-gray-600">{event.type}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gallery */}
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Campus Gallery</h3>
                <div className="grid grid-cols-2 gap-6">
                  {[1,2,3,4].map((i) => (
                    <div key={i} className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
                      <img 
                        src={`/gallery-${i}.jpg`}
                        alt={`Campus ${i}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                        onError={(e) => {
                          const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='%23f3f4f6'/><text x='100' y='100' text-anchor='middle' dy='.3em' fill='%236b7280'>Campus ${i}</text></svg>`;
                          e.target.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Announcements */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                📢 Announcements
              </h3>
              <div className="space-y-4">
                <div className="border-l-4 border-blue-600 pl-3">
                  <h4 className="font-semibold text-sm text-gray-900">Summer 2026 Registration Open</h4>
                  <p className="text-xs text-gray-600">Register for Summer semester courses now</p>
                  <span className="text-xs text-blue-600">Dec 10, 2025</span>
                </div>
                <div className="border-l-4 border-green-600 pl-3">
                  <h4 className="font-semibold text-sm text-gray-900">Library Hours Extended</h4>
                  <p className="text-xs text-gray-600">24/7 access during Semesters</p>
                  <span className="text-xs text-green-600">Dec 08, 2025</span>
                </div>
                <div className="border-l-4 border-orange-600 pl-3">
                  <h4 className="font-semibold text-sm text-gray-900">Scholarship Applications</h4>
                  <p className="text-xs text-gray-600">Merit-based scholarships available</p>
                  <span className="text-xs text-orange-600">Dec 05, 2025</span>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="bg-gray-50 border rounded-lg p-6 mb-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Links</h3>
              <div className="space-y-2">
                {[
                  "Academic Calendar",
                  "Course Catalog",
                  "Student Services",
                  "Campus Map",
                  "IT Help Desk",
                  "Library Resources",
                  "Career Services",
                  "Health Services"
                ].map((link, index) => (
                  <a key={index} href="#" className="block text-sm text-blue-600 hover:text-blue-800 hover:underline">
                    {link}
                  </a>
                ))}
              </div>
            </div>

            {/* Campus Stats */}
            <div className="bg-gradient-to-br from-purple-500 to-pink-500 text-white rounded-lg p-6">
              <h3 className="text-lg font-bold mb-4">Campus by Numbers</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm">Students</span>
                  <span className="font-bold">15,000+</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Faculty</span>
                  <span className="font-bold">1,200</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Programs</span>
                  <span className="font-bold">150+</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Research Labs</span>
                  <span className="font-bold">85</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Alumni</span>
                  <span className="font-bold">50,000+</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h4 className="text-lg font-bold mb-4">Smart Campus University</h4>
              <p className="text-gray-300 text-sm mb-4">
                Leading the future of education through innovation, research, and academic excellence.
              </p>
              <div className="flex space-x-2.5">
                <a href="#" className="text-gray-300 hover:text-blue-400 transition-colors">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                  </svg>
                
                </a>
                <a href="#" className="text-gray-300 hover:text-blue-700 transition-colors">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </a>
                <a href="#" className="text-gray-300 hover:text-pink-400 transition-colors">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.624 5.367 11.99 11.988 11.99s11.99-5.366 11.99-11.99C24.007 5.367 18.641.001 12.017.001zm6.624 18.611c0 1.36-1.104 2.464-2.464 2.464H5.482c-1.36 0-2.464-1.104-2.464-2.464V5.482c0-1.36 1.104-2.464 2.464-2.464h10.695c1.36 0 2.464 1.104 2.464 2.464v13.129z"/>
                    <path d="M12.017 5.838c-3.403 0-6.149 2.746-6.149 6.149s2.746 6.15 6.149 6.15 6.15-2.747 6.15-6.15-2.747-6.149-6.15-6.149zm0 10.13c-2.196 0-3.982-1.785-3.982-3.981s1.785-3.982 3.982-3.982 3.981 1.786 3.981 3.982-1.785 3.981-3.981 3.981z"/>
                    <circle cx="18.406" cy="5.594" r="1.44"/>
                  </svg>
                
                </a>
                <a href="#" className="text-gray-300 hover:text-red-500 transition-colors">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </a>
              </div>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Academics</h4>
              <div className="space-y-2 text-sm text-gray-300">
                <a href="#" className="block hover:text-white">Undergraduate</a>
                <a href="#" className="block hover:text-white">Post Graduate</a>
                <a href="#" className="block hover:text-white">Online Programs</a>
                
              </div>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Campus Life</h4>
              <div className="space-y-2 text-sm text-gray-300">
                <a href="#" className="block hover:text-white">Hostel Blocks</a>
                <a href="#" className="block hover:text-white">Dining</a>
                <a href="#" className="block hover:text-white">Athletics</a>
                <a href="#" className="block hover:text-white">Organizations</a>
              </div>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Contact</h4>
              <div className="space-y-2 text-sm text-gray-300">
                <p>📍 Acad Building, VNIT, South Ambazari<br/>Nagpur, MH, 440010</p>
                <p>📞 +91-712-2801001</p>
                <p>✉️ info@vnitcampus.edu</p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-700 mt-8 pt-6 text-center text-sm text-gray-400">
            <p>&copy;   Thanks for using my smart website | ~ Chandragiri Balaji</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
