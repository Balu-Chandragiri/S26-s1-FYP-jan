#!/usr/bin/env python3
"""
Flask API for ML Placement Prediction
Serves predictions to the React frontend
"""

import os
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from improved_ml_predictor import ImprovedPlacementPredictor
import warnings
import cv2
import numpy as np
import pickle
import json
from datetime import datetime
import base64
from io import BytesIO
from fpdf import FPDF
warnings.filterwarnings('ignore')

# Get the directofrom sklearn.preprocessing import LabelEncoder
import subprocess

# Global variable to track attendance process
attendance_process = None

# Get the directory where this script is located
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(__name__)
CORS(app)

# Initialize predictor globally
predictor = None

def init_predictor():
    global predictor
    if predictor is None:
        dataset_path = os.path.join(SCRIPT_DIR, "Placed_students_for_Campus_Placement_Cycle_2023-24.xlsx")
        predictor = ImprovedPlacementPredictor(dataset_path)
        predictor.load_and_preprocess_data()
        if not predictor.load_models():
            predictor.train_models()
    return predictor

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "ok", "message": "ML API is running"})

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        
        branch = data.get('branch', '')
        gender = data.get('gender', '')
        xth = float(data.get('xth', 0))
        xiith = float(data.get('xiith', 0))
        cgpa = float(data.get('cgpa', 0))
        backlogs = int(data.get('backlogs', 0))
        internships = int(data.get('internships', 0))
        
        # Eligibility checks
        if xth < 70:
            return jsonify({
                "success": False,
                "error": "Not eligible: Minimum 70% required in 10th standard"
            })
        
        if xiith < 70:
            return jsonify({
                "success": False,
                "error": "Not eligible: Minimum 70% required in 12th standard"
            })
        
        if backlogs > 0:
            return jsonify({
                "success": False,
                "error": "Not eligible: No backlogs allowed for campus placements"
            })
        
        # Initialize predictor
        pred = init_predictor()
        
        student_data = {
            'branch': branch,
            'gender': gender,
            'xth': xth,
            'xiith': xiith,
            'cgpa': cgpa,
            'internships': internships
        }
        
        # Get predictions
        results = pred.predict_for_student(student_data)
        
        if results.empty:
            return jsonify({
                "success": False,
                "error": "No eligible placements found for this profile"
            })
        
        # Convert DataFrame to list of dicts
        predictions = results.to_dict('records')
        
        # Calculate overall placement probability using all 5 features
        placement_prob = 0.75
        try:
            import numpy as np
            input_scaled = pred.scaler.transform([[xth, xiith, cgpa]])[0]
            branch_enc = pred.safe_transform('Current Branch', branch)
            gender_enc = pred.safe_transform('Gender', gender)
            features = np.array([[input_scaled[0], input_scaled[1], input_scaled[2], gender_enc, branch_enc]])
            placement_prob = pred.placement_model.predict_proba(features)[0][1]
        except Exception as e:
            print(f"Error calculating probability: {e}")
        
        return jsonify({
            "success": True,
            "studentProfile": student_data,
            "placementProbability": float(placement_prob),
            "predictions": predictions,
            "totalCompanies": len(predictions)
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/ppo', methods=['POST'])
def handle_ppo():
    try:
        data = request.json
        
        ppo_details = {
            "company": data.get('ppoCompany', ''),
            "profile": data.get('ppoProfile', ''),
            "sector": data.get('ppoSector', ''),
            "location": data.get('ppoLocation', ''),
            "ctc": data.get('ppoCTC', ''),
            "cgpa": data.get('cgpa', ''),
            "probability": 1.0
        }
        
        return jsonify({
            "success": True,
            "isPPO": True,
            "ppoDetails": ppo_details
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/branches', methods=['GET'])
def get_branches():
    """Get available branches from the dataset"""
    try:
        pred = init_predictor()
        branches = pred.le_dict['Current Branch'].classes_.tolist()
        branches = [b for b in branches if b != 'Unknown']
        return jsonify({"branches": sorted(branches)})
    except Exception as e:
        return jsonify({"branches": [
            "Computer Science and Engineering",
            "Electronics and Communication Engineering",
            "Electrical Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Chemical Engineering",
            "Metallurgical and Materials Engineering",
            "Mining Engineering",
        ]})

@app.route('/api/metrics', methods=['GET'])
def get_metrics():
    """Get model performance metrics"""
    try:
        pred = init_predictor()
        return jsonify({
            "success": True,
            "metrics": pred.performance_metrics
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

# =======================
# ATTENDANCE SYSTEM API
# =======================

ATTENDANCE_MODEL_PATH = os.path.join(SCRIPT_DIR, "..", "smart attendance system", "face_model.pkl")
IMAGE_SIZE = (128, 128)
CONFIDENCE_THRESHOLD = 0.65

# Global attendance sessions storage
attendance_sessions = {}

class WebAttendanceSystem:
    """Attendance system adapted for web API"""
    def __init__(self, session_id):
        self.session_id = session_id
        self.model = None
        self.face_cascade = None
        self.eye_cascade = None
        self.marked_students = {}
        self.today = datetime.now().strftime("%Y-%m-%d")
        
    def load_model(self):
        """Load face recognition model"""
        if not os.path.exists(ATTENDANCE_MODEL_PATH):
            return False, "Model not found. Train the model first."
        
        try:
            with open(ATTENDANCE_MODEL_PATH, 'rb') as f:
                self.model = pickle.load(f)
            
            self.face_cascade = cv2.CascadeClassifier(
                cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
            )
            self.eye_cascade = cv2.CascadeClassifier(
                cv2.data.haarcascades + 'haarcascade_eye.xml'
            )
            
            return True, f"Model loaded. Accuracy: {self.model['accuracy']*100:.1f}%"
        except Exception as e:
            return False, f"Error loading model: {str(e)}"
    
    def preprocess_face(self, face_gray):
        """Preprocess face for prediction"""
        face = cv2.resize(face_gray, IMAGE_SIZE)
        face = cv2.equalizeHist(face)
        return face.flatten().reshape(1, -1)
    
    def predict(self, face_gray):
        """Predict student name using PCA + SVM"""
        try:
            features = self.preprocess_face(face_gray)
            features_pca = self.model['pca'].transform(features)
            
            prediction = self.model['svm'].predict(features_pca)[0]
            probabilities = self.model['svm'].predict_proba(features_pca)[0]
            confidence = max(probabilities)
            
            name = self.model['label_encoder'].inverse_transform([prediction])[0]
            return name, confidence
        except Exception as e:
            return "Unknown", 0.0
    
    def process_frame(self, frame_data):
        """Process a single frame and detect faces"""
        try:
            # Decode base64 image
            img_data = base64.b64decode(frame_data.split(',')[1] if ',' in frame_data else frame_data)
            nparr = np.frombuffer(img_data, np.uint8)
            frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            if frame is None:
                return {"success": False, "error": "Invalid image data"}
            
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            
            # Detect faces
            faces = self.face_cascade.detectMultiScale(
                gray, scaleFactor=1.1, minNeighbors=5, minSize=(100, 100)
            )
            
            detected_faces = []
            for (x, y, w, h) in faces:
                # Check aspect ratio
                aspect = w / h
                if aspect < 0.7 or aspect > 1.4:
                    continue
                
                face_gray = gray[y:y+h, x:x+w]
                name, confidence = self.predict(face_gray)
                
                if confidence >= CONFIDENCE_THRESHOLD:
                    is_new = name not in self.marked_students
                    status = "new" if is_new else "already_marked"
                else:
                    name = "Unknown"
                    status = "unknown"
                
                detected_faces.append({
                    "name": name,
                    "confidence": float(confidence),
                    "bbox": {"x": int(x), "y": int(y), "w": int(w), "h": int(h)},
                    "status": status
                })
                
                # Draw on frame
                color = (0, 255, 0) if status == "new" else (255, 165, 0) if status == "already_marked" else (0, 0, 255)
                cv2.rectangle(frame, (x, y), (x+w, y+h), color, 2)
                cv2.putText(frame, f"{name} ({confidence*100:.0f}%)", 
                           (x, y-10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)
            
            # Encode processed frame back to base64
            _, buffer = cv2.imencode('.jpg', frame)
            processed_frame = base64.b64encode(buffer).decode('utf-8')
            
            return {
                "success": True,
                "faces": detected_faces,
                "processedFrame": f"data:image/jpeg;base64,{processed_frame}"
            }
            
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def mark_student(self, name):
        """Mark a student as present"""
        if name in self.marked_students:
            return False, "Already marked"
        
        time_now = datetime.now().strftime("%H:%M:%S")
        self.marked_students[name] = time_now
        return True, f"Marked at {time_now}"
    
    def generate_pdf(self):
        """Generate attendance PDF report"""
        try:
            pdf = FPDF()
            pdf.add_page()
            pdf.set_font("Arial", "B", 16)
            pdf.cell(0, 10, "ATTENDANCE REPORT", align="C")
            pdf.ln(10)
            
            pdf.set_font("Arial", "", 12)
            pdf.cell(0, 10, f"Date: {self.today}")
            pdf.ln(5)
            pdf.cell(0, 10, f"Total Present: {len(self.marked_students)}")
            pdf.ln(10)
            
            pdf.set_font("Arial", "B", 12)
            pdf.cell(60, 10, "S.No", border=1, align="C")
            pdf.cell(80, 10, "Name", border=1, align="C")
            pdf.cell(50, 10, "Time", border=1, align="C")
            pdf.ln()
            
            pdf.set_font("Arial", "", 11)
            for i, (name, time) in enumerate(sorted(self.marked_students.items()), 1):
                pdf.cell(60, 10, str(i), border=1, align="C")
                pdf.cell(80, 10, name, border=1, align="C")
                pdf.cell(50, 10, time, border=1, align="C")
                pdf.ln()
            
            # Save to BytesIO
            pdf_output = BytesIO()
            pdf_string = pdf.output(dest='S').encode('latin-1')
            pdf_output.write(pdf_string)
            pdf_output.seek(0)
            
            return pdf_output
            
        except Exception as e:
            return None

@app.route('/api/attendance/start', methods=['POST'])
def start_attendance():
    """Start a new attendance session"""
    try:
        session_id = f"session_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        
        system = WebAttendanceSystem(session_id)
        success, message = system.load_model()
        
        if not success:
            return jsonify({
                "success": False,
                "error": message
            }), 400
        
        attendance_sessions[session_id] = system
        
        return jsonify({
            "success": True,
            "sessionId": session_id,
            "message": message
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/attendance/process-frame', methods=['POST'])
def process_frame():
    """Process a video frame for face detection and recognition"""
    try:
        data = request.json
        session_id = data.get('sessionId')
        frame_data = data.get('frame')
        
        if not session_id or session_id not in attendance_sessions:
            return jsonify({
                "success": False,
                "error": "Invalid session"
            }), 400
        
        system = attendance_sessions[session_id]
        result = system.process_frame(frame_data)
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/attendance/mark', methods=['POST'])
def mark_attendance():
    """Mark a student as present"""
    try:
        data = request.json
        session_id = data.get('sessionId')
        name = data.get('name')
        
        if not session_id or session_id not in attendance_sessions:
            return jsonify({
                "success": False,
                "error": "Invalid session"
            }), 400
        
        system = attendance_sessions[session_id]
        success, message = system.mark_student(name)
        
        return jsonify({
            "success": success,
            "message": message,
            "markedCount": len(system.marked_students)
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/attendance/get-marked', methods=['GET'])
def get_marked_students():
    """Get list of marked students for a session"""
    try:
        session_id = request.args.get('sessionId')
        
        if not session_id or session_id not in attendance_sessions:
            return jsonify({
                "success": False,
                "error": "Invalid session"
            }), 400
        
        system = attendance_sessions[session_id]
        
        return jsonify({
            "success": True,
            "markedStudents": system.marked_students,
            "totalMarked": len(system.marked_students)
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/attendance/generate-pdf', methods=['POST'])
def generate_attendance_pdf():
    """Generate and download attendance PDF"""
    try:
        data = request.json
        session_id = data.get('sessionId')
        
        if not session_id or session_id not in attendance_sessions:
            return jsonify({
                "success": False,
                "error": "Invalid session"
            }), 400
        
        system = attendance_sessions[session_id]
        pdf_output = system.generate_pdf()
        
        if pdf_output is None:
            return jsonify({
                "success": False,
                "error": "Failed to generate PDF"
            }), 500
        
        filename = f"attendance_{system.today}.pdf"
        return send_file(
            pdf_output,
            mimetype='application/pdf',
            as_attachment=True,
            download_name=filename
        )
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/attendance/stop', methods=['POST'])
def stop_attendance():
    """Stop and cleanup attendance session"""
    try:
        data = request.json
        session_id = data.get('sessionId')
        
        if session_id and session_id in attendance_sessions:
            system = attendance_sessions[session_id]
            marked_count = len(system.marked_students)
            del attendance_sessions[session_id]
            
            return jsonify({
                "success": True,
                "markedCount": marked_count,
                "message": "Session ended successfully"
            })
        
        return jsonify({
            "success": True,
            "message": "Session not found or already ended"
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/attendance/launch', methods=['POST'])
def launch_attendance_script():
    """Launch the standalone attendance.py script"""
    global attendance_process
    try:
        # Path to the attendance.py script
        attendance_script = os.path.join(SCRIPT_DIR, "..", "smart attendance system", "attendance.py")
        
        if not os.path.exists(attendance_script):
            return jsonify({
                "success": False,
                "error": f"Attendance script not found at {attendance_script}"
            }), 404
        
        # Stop any existing process
        if attendance_process and attendance_process.poll() is None:
            attendance_process.terminate()
            attendance_process.wait(timeout=5)
        
        # Launch the script as a subprocess
        attendance_process = subprocess.Popen(
            ['python3', attendance_script],
            cwd=os.path.dirname(attendance_script),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        
        return jsonify({
            "success": True,
            "message": "Attendance system launched. OpenCV window will open shortly.",
            "pid": attendance_process.pid
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/attendance/records', methods=['GET'])
def get_attendance_records():
    """Get all attendance records from JSON file"""
    try:
        records_path = os.path.join(SCRIPT_DIR, "..", "attendance_records.json")
        
        if not os.path.exists(records_path):
            return jsonify({
                "success": True,
                "records": [],
                "message": "No attendance records found"
            })
        
        with open(records_path, 'r') as f:
            records = json.load(f)
        
        # Sort by date descending (most recent first)
        records.sort(key=lambda x: x['date'], reverse=True)
        
        return jsonify({
            "success": True,
            "records": records,
            "total": len(records)
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

if __name__ == '__main__':
    import os
    port = int(os.environ.get('PORT', 5001))
    print("Starting ML Prediction API...")
    print("Initializing predictor...")
    init_predictor()
    print(f"API ready at http://localhost:{port}")
    app.run(host='0.0.0.0', port=port, debug=False)
