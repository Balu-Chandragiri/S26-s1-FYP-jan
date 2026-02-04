import React, { useState, useEffect, useRef } from "react";
import { X, Camera, CameraOff, Download, Clock, Users, CheckCircle, AlertCircle, Maximize2, Minimize2 } from "lucide-react";
import { FaHome } from "react-icons/fa";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

export default function AttendanceCapture({ onClose }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [sessionId, setSessionId] = useState(null);
    const [cameraActive, setCameraActive] = useState(false);
    const [markedStudents, setMarkedStudents] = useState({});
    const [timerMinutes, setTimerMinutes] = useState(10);
    const [timeRemaining, setTimeRemaining] = useState(0);
    const [apiConnected, setApiConnected] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isExpanded, setIsExpanded] = useState(false);
    const [detectedFaces, setDetectedFaces] = useState([]);
    const streamRef = useRef(null);
    const processingRef = useRef(false);
    const timerRef = useRef(null);

    useEffect(() => {
        checkApiConnection();
        return () => {
            stopCamera();
        };
    }, []);

    useEffect(() => {
        if (cameraActive && timeRemaining > 0) {
            timerRef.current = setInterval(() => {
                setTimeRemaining(prev => {
                    if (prev <= 1) {
                        stopCamera();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [cameraActive, timeRemaining]);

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

    const startCamera = async () => {
        setError("");
        setLoading(true);

        try {
            // Launch the standalone attendance script
            const response = await fetch(`${API_BASE}/attendance/launch`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });

            const data = await response.json();

            if (!data.success) {
                setError(data.error || "Failed to launch attendance system");
                setLoading(false);
                return;
            }

            // Show success message
            alert(`✓ Attendance System Launched!\n\nAn OpenCV window will open showing your webcam.\n\nPress 'q' to quit the attendance system.`);

            // Close the modal since the standalone window is now open
            onClose();

        } catch (err) {
            setError(`Error launching attendance system: ${err.message}`);
        }

        setLoading(false);
    };

    const stopCamera = async () => {
        // Stop video stream
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }

        // Stop processing
        processingRef.current = false;

        // End session
        if (sessionId) {
            try {
                await fetch(`${API_BASE}/attendance/stop`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ sessionId })
                });
            } catch (e) {
                console.error("Error stopping session:", e);
            }
        }

        setCameraActive(false);
        if (timerRef.current) {
            clearInterval(timerRef.current);
        }
    };

    const renderVideoFeed = () => {
        const canvas = canvasRef.current;
        const video = videoRef.current;

        if (!canvas || !video) return;

        const ctx = canvas.getContext('2d');

        const render = () => {
            if (!processingRef.current || !cameraActive) return;

            if (video.readyState === video.HAVE_ENOUGH_DATA) {
                // Set canvas size to match video (only if changed)
                if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                }

                // Draw video frame
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            }

            // Continue rendering at 60fps
            requestAnimationFrame(render);
        };

        render();
    };

    const processFrames = async () => {
        if (!sessionId || !videoRef.current || !canvasRef.current) return;

        processingRef.current = true;

        const processLoop = async () => {
            if (!processingRef.current || !cameraActive) return;

            try {
                const video = videoRef.current;

                if (video.readyState === video.HAVE_ENOUGH_DATA) {
                    // Capture current frame for API processing
                    const tempCanvas = document.createElement('canvas');
                    tempCanvas.width = video.videoWidth;
                    tempCanvas.height = video.videoHeight;
                    const tempCtx = tempCanvas.getContext('2d');
                    tempCtx.drawImage(video, 0, 0);

                    // Convert to base64 for API processing
                    const frameData = tempCanvas.toDataURL('image/jpeg', 0.8);

                    // Send to API for processing
                    const response = await fetch(`${API_BASE}/attendance/process-frame`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ sessionId, frame: frameData })
                    });

                    const result = await response.json();

                    if (result.success && result.faces) {
                        setDetectedFaces(result.faces);

                        // Auto-mark new detected students
                        for (const face of result.faces) {
                            if (face.status === 'new' && face.name !== 'Unknown') {
                                await markStudent(face.name);
                            }
                        }
                    }
                }
            } catch (err) {
                console.error("Frame processing error:", err);
            }

            // Process next frame after delay
            setTimeout(processLoop, 500); // Process every 500ms
        };

        processLoop();
    };

    const markStudent = async (name) => {
        if (!sessionId || markedStudents[name]) return;

        try {
            const response = await fetch(`${API_BASE}/attendance/mark`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId, name })
            });

            const result = await response.json();

            if (result.success) {
                // Fetch updated list
                const listRes = await fetch(`${API_BASE}/attendance/get-marked?sessionId=${sessionId}`);
                const listData = await listRes.json();

                if (listData.success) {
                    setMarkedStudents(listData.markedStudents);
                }
            }
        } catch (err) {
            console.error("Error marking student:", err);
        }
    };

    const downloadReport = async () => {
        if (!sessionId) return;

        try {
            const response = await fetch(`${API_BASE}/attendance/generate-pdf`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId })
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `attendance_${new Date().toISOString().split('T')[0]}.pdf`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
            } else {
                setError("Failed to generate PDF");
            }
        } catch (err) {
            setError(`Download error: ${err.message}`);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className={`bg-white shadow-2xl w-full overflow-hidden transition-all duration-300 rounded-2xl ${isExpanded ? 'max-w-full h-[calc(100vh-2rem)]' : 'max-w-6xl max-h-[90vh]'}`}>
                {/* Header with VNIT Banner */}
                <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Camera className="w-6 h-6 text-white" />
                            <h2 className="text-xl font-bold text-white">Smart Attendance System</h2>
                        </div>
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
                </div>

                <div className={`p-6 overflow-y-auto ${isExpanded ? 'h-[calc(100vh-80px)]' : 'max-h-[calc(90vh-80px)]'}`}>
                    {!apiConnected && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4 flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                            <div>
                                <h4 className="font-semibold text-yellow-800">ML API Not Running</h4>
                                <p className="text-sm text-yellow-700 mt-1">
                                    Start the ML server in the <code className="bg-yellow-100 px-1 rounded">fypp</code> folder:
                                </p>
                                <code className="block mt-2 bg-gray-900 text-green-400 p-2 rounded text-sm">
                                    python api.py
                                </code>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                            {error}
                        </div>
                    )}

                    {!cameraActive ? (
                        /* Initial State - Not Connected */
                        <div className="space-y-6">
                            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                                <h3 className="font-semibold text-emerald-800 mb-2">How it works</h3>
                                <p className="text-sm text-emerald-700">
                                    This system uses ML-based face recognition to automatically mark student attendance.
                                    Simply start the camera and position students in front of it. The system will detect
                                    and recognize faces in real-time.
                                </p>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Auto-Stop Timer (minutes)
                                    </label>
                                    <select
                                        value={timerMinutes}
                                        onChange={(e) => setTimerMinutes(parseInt(e.target.value))}
                                        className="w-full md:w-64 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                    >
                                        <option value={5}>5 minutes</option>
                                        <option value={10}>10 minutes</option>
                                        <option value={15}>15 minutes</option>
                                        <option value={20}>20 minutes</option>
                                        <option value={30}>30 minutes</option>
                                        <option value={60}>60 minutes</option>
                                    </select>
                                    <p className="text-xs text-gray-500 mt-1">Camera will automatically stop after this duration</p>
                                </div>

                                <button
                                    onClick={startCamera}
                                    disabled={loading || !apiConnected}
                                    className="w-full md:w-auto px-8 py-4 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 text-lg"
                                >
                                    {loading ? (
                                        <>
                                            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            Starting...
                                        </>
                                    ) : (
                                        <>
                                            <Camera className="w-6 h-6" />
                                            Connect to Camera
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    ) : (
                        /* Camera Active State */
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Video Feed */}
                            <div className="lg:col-span-2 space-y-4">
                                <div className="bg-gray-900 rounded-xl overflow-hidden relative">
                                    {/* Hidden video element for stream */}
                                    <video
                                        ref={videoRef}
                                        autoPlay
                                        playsInline
                                        muted
                                        className="hidden"
                                    />

                                    {/* Canvas showing live feed with bounding boxes */}
                                    <canvas
                                        ref={canvasRef}
                                        className="w-full h-auto rounded-lg"
                                        style={{ display: 'block', maxWidth: '100%' }}
                                    />

                                    {/* Overlay Info */}
                                    <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                                        <div className="bg-black/60 backdrop-blur-sm text-white px-4 py-2 rounded-lg flex items-center gap-2">
                                            <Clock className="w-5 h-5 text-emerald-400" />
                                            <span className="font-mono text-lg">{formatTime(timeRemaining)}</span>
                                        </div>
                                        <div className="bg-black/60 backdrop-blur-sm text-white px-4 py-2 rounded-lg flex items-center gap-2">
                                            <Users className="w-5 h-5 text-emerald-400" />
                                            <span className="font-semibold">{Object.keys(markedStudents).length} Marked</span>
                                        </div>
                                    </div>

                                    {/* Detected Faces Info */}
                                    {detectedFaces.length > 0 && (
                                        <div className="absolute bottom-4 left-4 right-4">
                                            <div className="bg-black/70 backdrop-blur-sm text-white px-4 py-3 rounded-lg space-y-1">
                                                {detectedFaces.map((face, idx) => (
                                                    <div key={idx} className="flex items-center justify-between text-sm">
                                                        <span className={`font-semibold ${face.status === 'new' ? 'text-green-400' : face.status === 'already_marked' ? 'text-orange-400' : 'text-red-400'}`}>
                                                            {face.status === 'new' && '🟢 '}
                                                            {face.status === 'already_marked' && '🟧 '}
                                                            {face.status === 'unknown' && '🔴 '}
                                                            {face.name}
                                                        </span>
                                                        <span className="text-gray-300">
                                                            {(face.confidence * 100).toFixed(0)}% confidence
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Live indicator */}
                                    <div className="absolute top-4 right-4">
                                        <div className="flex items-center gap-2 bg-red-600 px-3 py-1 rounded-full">
                                            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                                            <span className="text-white text-xs font-bold">LIVE</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        onClick={stopCamera}
                                        className="flex-1 px-6 py-3 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 flex items-center justify-center gap-2"
                                    >
                                        <CameraOff className="w-5 h-5" />
                                        Stop Camera
                                    </button>
                                    <button
                                        onClick={downloadReport}
                                        disabled={Object.keys(markedStudents).length === 0}
                                        className="flex-1 px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        <Download className="w-5 h-5" />
                                        Download Report
                                    </button>
                                </div>
                            </div>

                            {/* Marked Students List */}
                            <div className="space-y-4">
                                <div className="bg-white border border-gray-200 rounded-xl p-4">
                                    <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                        <CheckCircle className="w-5 h-5 text-green-600" />
                                        Marked Attendance ({Object.keys(markedStudents).length})
                                    </h3>
                                    <div className="space-y-2 max-h-[500px] overflow-y-auto">
                                        {Object.keys(markedStudents).length === 0 ? (
                                            <p className="text-sm text-gray-500 text-center py-4">No students marked yet</p>
                                        ) : (
                                            Object.entries(markedStudents).sort(([a], [b]) => a.localeCompare(b)).map(([name, time]) => (
                                                <div key={name} className="bg-green-50 border border-green-200 rounded-lg p-3">
                                                    <div className="flex justify-between items-center">
                                                        <span className="font-medium text-gray-900">{name}</span>
                                                        <span className="text-sm text-gray-600">{time}</span>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>

                                {/* Quick Stats */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-emerald-50 rounded-lg p-3 text-center">
                                        <p className="text-2xl font-bold text-emerald-600">{Object.keys(markedStudents).length}</p>
                                        <p className="text-xs text-gray-600">Present</p>
                                    </div>
                                    <div className="bg-blue-50 rounded-lg p-3 text-center">
                                        <p className="text-2xl font-bold text-blue-600">{detectedFaces.length}</p>
                                        <p className="text-xs text-gray-600">Detected Now</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
