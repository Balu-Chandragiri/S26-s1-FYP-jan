import React from "react";
import {
  FaLaptopCode,
  FaSatelliteDish,
  FaBolt,
  FaCogs,
  FaDraftingCompass,
  FaFlask,
  FaAtom,
  FaSquareRootAlt,
  FaBookOpen,
  FaChartLine,
  FaBuilding,
} from "react-icons/fa";
import { GiAnvil, GiMiningHelmet } from "react-icons/gi";

const departments = [
  { name: "Computer Science", icon: <FaLaptopCode /> },
  { name: "Electronics & Communication", icon: <FaSatelliteDish /> },
  { name: "Electrical Engineering", icon: <FaBolt /> },
  { name: "Mechanical Engineering", icon: <FaCogs /> },
  { name: "Civil Engineering", icon: <FaDraftingCompass /> },
  { name: "Chemical Engineering", icon: <FaFlask /> },
  { name: "Metallurgy", icon: <GiAnvil /> },
  { name: "Mining Engineering", icon: <GiMiningHelmet /> },
  { name: "Physics", icon: <FaAtom /> },
  { name: "Mathematics", icon: <FaSquareRootAlt /> },
  { name: "Humanities", icon: <FaBookOpen /> },
  { name: "Architecture", icon: <FaBuilding /> },
];

export default function DepartmentGrid() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 p-6">
      {departments.map((dept, index) => (
        <div
          key={index}
          className="flex flex-col items-center justify-center p-4 border rounded-lg shadow-md transition-all duration-300 ease-in-out transform hover:-translate-y-2 hover:shadow-2xl hover:bg-blue-500 group"
        >
          <div className="text-4xl text-blue-600 transition-colors duration-300 group-hover:text-white">{dept.icon}</div>
          <p className="mt-2 text-sm font-semibold text-gray-700 transition-colors duration-300 group-hover:text-white">{dept.name}</p>
        </div>
      ))}
    </div>
  );
}