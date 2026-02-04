import React from "react";
import { FaTwitter, FaLinkedinIn, FaFacebookF, FaInstagram, FaYoutube } from "react-icons/fa";

export default function SocialIcons() {
  return (
    <div className="flex flex-row space-x-3">
      <a
        href="https://twitter.com"
        target="_blank"
        rel="noopener noreferrer"
        className="w-8 h-8 flex items-center justify-center bg-white border border-gray-300 hover:bg-sky-400 hover:border-sky-400 text-sky-500 hover:text-white rounded-lg shadow-md hover:shadow-lg transform hover:scale-110 transition-all duration-300"
      >
        <FaTwitter size={14} />
      </a>
      <a
        href="https://linkedin.com"
        target="_blank"
        rel="noopener noreferrer"
        className="w-8 h-8 flex items-center justify-center bg-white border border-gray-300 hover:bg-blue-700 hover:border-blue-700 text-blue-600 hover:text-white rounded-lg shadow-md hover:shadow-lg transform hover:scale-110 transition-all duration-300"
      >
        <FaLinkedinIn size={14} />
      </a>
      <a
        href="https://facebook.com"
        target="_blank"
        rel="noopener noreferrer"
        className="w-8 h-8 flex items-center justify-center bg-white border border-gray-300 hover:bg-blue-600 hover:border-blue-600 text-blue-500 hover:text-white rounded-lg shadow-md hover:shadow-lg transform hover:scale-110 transition-all duration-300"
      >
        <FaFacebookF size={14} />
      </a>
      <a
        href="https://instagram.com"
        target="_blank"
        rel="noopener noreferrer"
        className="w-8 h-8 flex items-center justify-center bg-white border border-gray-300 hover:bg-gradient-to-r hover:from-purple-500 hover:to-pink-500 hover:border-pink-500 text-pink-500 hover:text-white rounded-lg shadow-md hover:shadow-lg transform hover:scale-110 transition-all duration-300"
      >
        <FaInstagram size={14} />
      </a>
      <a
        href="https://youtube.com"
        target="_blank"
        rel="noopener noreferrer"
        className="w-8 h-8 flex items-center justify-center bg-white border border-gray-300 hover:bg-red-600 hover:border-red-600 text-red-500 hover:text-white rounded-lg shadow-md hover:shadow-lg transform hover:scale-110 transition-all duration-300"
      >
        <FaYoutube size={14} />
      </a>
    </div>
  );
}
