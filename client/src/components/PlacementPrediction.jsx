import React, { useState, useEffect } from "react";
import { X, Download, TrendingUp, Building2, MapPin, IndianRupee, AlertCircle, Maximize2, Minimize2 } from "lucide-react";
import jsPDF from "jspdf";
import "jspdf-autotable";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

const BRANCHES = [
  "Computer Science and Engineering",
  "Electronics and Communication Engineering",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
  "Metallurgical and Materials Engineering",
  "Mining Engineering",
];

export default function PlacementPrediction({ onClose }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [apiConnected, setApiConnected] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [formData, setFormData] = useState({
    branch: "",
    gender: "",
    xth: "",
    xiith: "",
    cgpa: "",
    backlogs: "",
    internships: "",
    hasPPO: false,
    ppoCompany: "",
    ppoProfile: "",
    ppoSector: "",
    ppoLocation: "",
    ppoCTC: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    checkApiConnection();
  }, []);

  const checkApiConnection = async () => {
    try {
      const res = await fetch(`${API_BASE}/health`);
      if (res.ok) {
        setApiConnected(true);
      }
    } catch (e) {
      setApiConnected(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const validateAndPredict = async () => {
    setError("");
    
    const xth = parseFloat(formData.xth);
    const xiith = parseFloat(formData.xiith);
    const cgpa = parseFloat(formData.cgpa);
    const backlogs = parseInt(formData.backlogs);

    if (!formData.branch || !formData.gender) {
      setError("Please fill all required fields");
      return;
    }

    if (xth < 70) {
      setError("Not eligible: Minimum 70% required in 10th standard");
      return;
    }

    if (xiith < 70) {
      setError("Not eligible: Minimum 70% required in 12th standard");
      return;
    }

    if (backlogs > 0) {
      setError("Not eligible: No backlogs allowed for campus placements");
      return;
    }

    if (formData.hasPPO) {
      if (!formData.ppoCompany || !formData.ppoProfile || !formData.ppoCTC) {
        setError("Please fill all PPO details");
        return;
      }
      
      setResults({
        isPPO: true,
        ppoDetails: {
          company: formData.ppoCompany,
          profile: formData.ppoProfile,
          sector: formData.ppoSector,
          location: formData.ppoLocation,
          ctc: formData.ppoCTC,
          cgpa: cgpa.toFixed(2),
        }
      });
      setStep(3);
      return;
    }

    setLoading(true);
    
    try {
      const response = await fetch(`${API_BASE}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branch: formData.branch,
          gender: formData.gender,
          xth: xth,
          xiith: xiith,
          cgpa: cgpa,
          backlogs: backlogs,
          internships: parseInt(formData.internships) || 0
        })
      });

      const data = await response.json();

      if (!data.success) {
        setError(data.error || "Prediction failed");
        setLoading(false);
        return;
      }

      setResults({
        isPPO: false,
        studentProfile: data.studentProfile,
        predictions: data.predictions.map(p => ({
          company: p.Company,
          profile: p.Job_Profile,
          sector: p.Sector,
          location: p.Location,
          ctc: p.CTC_Range,
          cgpa: p.CGPA_Range,
          prob: p.Placement_Probability
        })),
        placementProbability: data.placementProbability,
        totalCompanies: data.totalCompanies
      });
      setStep(3);
    } catch (e) {
      setError("Could not connect to ML server. Make sure the API is running.");
      console.error(e);
    }
    
    setLoading(false);
  };

  const downloadResults = () => {
    if (!results) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const now = new Date().toLocaleString();

    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, pageWidth, 40, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("Placement Prediction Report", pageWidth / 2, 18, { align: "center" });
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Generated: ${now}`, pageWidth / 2, 28, { align: "center" });
    doc.text("Smart Campus - ML Placement System", pageWidth / 2, 35, { align: "center" });

    doc.setTextColor(0, 0, 0);

    if (results.isPPO) {
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text("Pre-Placement Offer (PPO) Confirmed", 14, 55);
      
      const ppoData = [
        ["Company", results.ppoDetails.company],
        ["Job Profile", results.ppoDetails.profile],
        ["Sector", results.ppoDetails.sector || "N/A"],
        ["Location", results.ppoDetails.location || "N/A"],
        ["CTC", `INR ${results.ppoDetails.ctc} LPA`],
        ["CGPA", results.ppoDetails.cgpa],
        ["Placement Status", "100% Confirmed"],
      ];

      doc.autoTable({
        startY: 65,
        head: [["Field", "Details"]],
        body: ppoData,
        theme: "grid",
        headStyles: { fillColor: [34, 197, 94], fontSize: 11 },
        styles: { fontSize: 10 },
      });

    } else {
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("Student Profile", 14, 55);

      const profileData = [
        ["Branch", results.studentProfile.branch],
        ["Gender", results.studentProfile.gender],
        ["10th Percentage", `${results.studentProfile.xth}%`],
        ["12th Percentage", `${results.studentProfile.xiith}%`],
        ["Current CGPA", results.studentProfile.cgpa.toString()],
        ["Internships", results.studentProfile.internships?.toString() || "0"],
      ];

      doc.autoTable({
        startY: 60,
        body: profileData,
        theme: "plain",
        styles: { fontSize: 10, cellPadding: 2 },
        columnStyles: { 0: { fontStyle: "bold", cellWidth: 50 } },
      });

      const summaryY = doc.lastAutoTable.finalY + 10;
      doc.setFillColor(239, 246, 255);
      doc.roundedRect(14, summaryY, pageWidth - 28, 25, 3, 3, "F");
      
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(37, 99, 235);
      doc.text(`Placement Probability: ${(results.placementProbability * 100).toFixed(0)}%`, 20, summaryY + 10);
      doc.text(`Eligible Companies: ${results.predictions.length}`, 100, summaryY + 10);
      
      const topCtc = results.predictions[0]?.ctc || "N/A";
      doc.text(`Top CTC: ${topCtc}`, 20, summaryY + 18);

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("Eligible Companies", 14, summaryY + 38);

      const tableData = results.predictions.map(p => [
        p.company,
        p.profile,
        p.sector,
        p.location,
        p.ctc,
        p.cgpa,
        `${(parseFloat(p.prob) * 100).toFixed(0)}%`,
      ]);

      doc.autoTable({
        startY: summaryY + 43,
        head: [["Company", "Profile", "Sector", "Location", "CTC", "CGPA Range", "Probability"]],
        body: tableData,
        theme: "striped",
        headStyles: { fillColor: [37, 99, 235], fontSize: 9 },
        styles: { fontSize: 8, cellPadding: 2 },
        columnStyles: {
          0: { cellWidth: 30 },
          1: { cellWidth: 28 },
          2: { cellWidth: 25 },
          3: { cellWidth: 25 },
          4: { cellWidth: 25 },
          5: { cellWidth: 22 },
          6: { cellWidth: 20 },
        },
      });

      const footerY = doc.internal.pageSize.getHeight() - 15;
      doc.setFontSize(8);
      doc.setFont("helvetica", "italic");
      doc.setTextColor(100, 100, 100);
      doc.text("Note: Predictions are based on historical placement data and ML analysis.", 14, footerY);
    }

    doc.save(`placement_predictions_${formData.branch.replace(/\s+/g, "_").toLowerCase()}.pdf`);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className={`bg-white shadow-2xl w-full overflow-hidden transition-all duration-300 rounded-2xl ${isExpanded ? 'max-w-full h-[calc(100vh-2rem)]' : 'max-w-4xl max-h-[90vh]'}`}>
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-6 h-6" />
            ML Placement Prediction
          </h2>
          <div className="flex items-center gap-3">
            <span className={`text-xs px-2 py-1 rounded-full ${apiConnected ? 'bg-green-500' : 'bg-red-500'} text-white`}>
              {apiConnected ? '● ML API Connected' : '● API Offline'}
            </span>
            <button 
              onClick={() => setIsExpanded(!isExpanded)} 
              className="text-white/80 hover:text-white"
              title={isExpanded ? "Minimize" : "Maximize"}
            >
              {isExpanded ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
            </button>
            <button onClick={onClose} className="text-white/80 hover:text-white">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className={`p-6 overflow-y-auto ${isExpanded ? 'h-[calc(100vh-80px)]' : 'max-h-[calc(90vh-80px)]'}`}>
          {!apiConnected && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
              <div>
                <h4 className="font-semibold text-yellow-800">ML API Not Running</h4>
                <p className="text-sm text-yellow-700 mt-1">
                  Start the ML server by running in the <code className="bg-yellow-100 px-1 rounded">fypp</code> folder:
                </p>
                <code className="block mt-2 bg-gray-900 text-green-400 p-2 rounded text-sm">
                  pip install -r requirements.txt && python api.py
                </code>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-800 mb-2">How it works</h3>
                <p className="text-sm text-blue-700">
                  This ML model analyzes your academic profile and predicts eligible companies 
                  based on historical placement data from Past year students.
                </p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Branch *</label>
                  <select
                    name="branch"
                    value={formData.branch}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select Branch</option>
                    {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">10th Percentage *</label>
                  <input
                    type="number"
                    name="xth"
                    value={formData.xth}
                    onChange={handleChange}
                    placeholder="e.g., 85"
                    min="0"
                    max="100"
                    step="0.1"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">12th Percentage *</label>
                  <input
                    type="number"
                    name="xiith"
                    value={formData.xiith}
                    onChange={handleChange}
                    placeholder="e.g., 82"
                    min="0"
                    max="100"
                    step="0.1"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Current CGPA *</label>
                  <input
                    type="number"
                    name="cgpa"
                    value={formData.cgpa}
                    onChange={handleChange}
                    placeholder="e.g., 8.5"
                    min="0"
                    max="10"
                    step="0.01"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Number of Backlogs *</label>
                  <input
                    type="number"
                    name="backlogs"
                    value={formData.backlogs}
                    onChange={handleChange}
                    placeholder="0"
                    min="0"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Number of Internships</label>
                  <input
                    type="number"
                    name="internships"
                    value={formData.internships}
                    onChange={handleChange}
                    placeholder="0"
                    min="0"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div className="flex items-center">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="hasPPO"
                      checked={formData.hasPPO}
                      onChange={handleChange}
                      className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">I have a PPO</span>
                  </label>
                </div>
              </div>

              {formData.hasPPO && (
                <div className="border-t pt-4 mt-4">
                  <h4 className="font-semibold text-gray-800 mb-3">PPO Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      name="ppoCompany"
                      value={formData.ppoCompany}
                      onChange={handleChange}
                      placeholder="Company Name *"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      name="ppoProfile"
                      value={formData.ppoProfile}
                      onChange={handleChange}
                      placeholder="Job Profile *"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      name="ppoSector"
                      value={formData.ppoSector}
                      onChange={handleChange}
                      placeholder="Sector"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      name="ppoLocation"
                      value={formData.ppoLocation}
                      onChange={handleChange}
                      placeholder="Job Location"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="number"
                      name="ppoCTC"
                      value={formData.ppoCTC}
                      onChange={handleChange}
                      placeholder="CTC in LPA *"
                      step="0.1"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-between pt-4">
                <button
                  onClick={() => setFormData({
                    branch: "",
                    gender: "",
                    xth: "",
                    xiith: "",
                    cgpa: "",
                    backlogs: "",
                    internships: "",
                    hasPPO: false,
                    ppoCompany: "",
                    ppoProfile: "",
                    ppoSector: "",
                    ppoLocation: "",
                    ppoCTC: "",
                  })}
                  type="button"
                  className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
                >
                  Clear Form
                </button>
                <button
                  onClick={validateAndPredict}
                  disabled={loading || (!apiConnected && !formData.hasPPO)}
                  className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Running ML Model...
                    </>
                  ) : (
                    <>
                      <TrendingUp className="w-5 h-5" />
                      Predict Placements
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 3 && results && (
            <div className="space-y-6">
              {results.isPPO ? (
                <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-green-800">PPO Confirmed!</h3>
                      <p className="text-green-600">Congratulations on your Pre-Placement Offer</p>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg p-4 space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Company</span>
                      <span className="font-semibold">{results.ppoDetails.company}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Job Profile</span>
                      <span className="font-semibold">{results.ppoDetails.profile}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Sector</span>
                      <span className="font-semibold">{results.ppoDetails.sector || "N/A"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Location</span>
                      <span className="font-semibold">{results.ppoDetails.location || "N/A"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">CTC</span>
                      <span className="font-semibold text-green-600">₹{results.ppoDetails.ctc} LPA</span>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl p-6 text-white">
                    <h3 className="text-xl font-bold mb-2">ML Prediction Results</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                      <div className="bg-white/20 rounded-lg p-3">
                        <p className="text-sm opacity-80">Placement Probability</p>
                        <p className="text-2xl font-bold">{(results.placementProbability * 100).toFixed(0)}%</p>
                      </div>
                      <div className="bg-white/20 rounded-lg p-3">
                        <p className="text-sm opacity-80">Eligible Companies</p>
                        <p className="text-2xl font-bold">{results.predictions.length}</p>
                      </div>
                      <div className="bg-white/20 rounded-lg p-3">
                        <p className="text-sm opacity-80">Your CGPA</p>
                        <p className="text-2xl font-bold">{results.studentProfile.cgpa}</p>
                      </div>
                      <div className="bg-white/20 rounded-lg p-3">
                        <p className="text-sm opacity-80">Top CTC</p>
                        <p className="text-xl font-bold">{results.predictions[0]?.ctc || "N/A"}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3">Eligible Companies ({results.predictions.length})</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="bg-gray-100">
                            <th className="text-left p-3 font-semibold text-gray-700">Company</th>
                            <th className="text-left p-3 font-semibold text-gray-700">Profile</th>
                            <th className="text-left p-3 font-semibold text-gray-700">Sector</th>
                            <th className="text-left p-3 font-semibold text-gray-700">Location</th>
                            <th className="text-left p-3 font-semibold text-gray-700">CTC</th>
                            <th className="text-left p-3 font-semibold text-gray-700">CGPA Range</th>
                            <th className="text-left p-3 font-semibold text-gray-700">Probability</th>
                          </tr>
                        </thead>
                        <tbody>
                          {results.predictions.map((p, i) => (
                            <tr key={i} className="border-b hover:bg-gray-50">
                              <td className="p-3 font-medium">{p.company}</td>
                              <td className="p-3 text-gray-600">{p.profile}</td>
                              <td className="p-3 text-gray-600">{p.sector}</td>
                              <td className="p-3 text-gray-600 flex items-center gap-1">
                                <MapPin className="w-4 h-4" />{p.location}
                              </td>
                              <td className="p-3 text-green-600 font-medium">{p.ctc}</td>
                              <td className="p-3 text-gray-600">{p.cgpa}</td>
                              <td className="p-3">
                                <span className={`px-2 py-1 rounded-full text-sm font-medium ${
                                  parseFloat(p.prob) >= 0.1 ? 'bg-green-100 text-green-700' :
                                  parseFloat(p.prob) >= 0.05 ? 'bg-yellow-100 text-yellow-700' :
                                  'bg-red-100 text-red-700'
                                }`}>
                                  {(parseFloat(p.prob) * 100).toFixed(1)}%
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}

              <div className="flex justify-between pt-4 border-t">
                <button
                  onClick={() => { setStep(1); setResults(null); }}
                  className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  ← Back to Form
                </button>
                <button
                  onClick={downloadResults}
                  className="px-6 py-2.5 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 flex items-center gap-2"
                >
                  <Download className="w-5 h-5" />
                  Download Results (PDF)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
