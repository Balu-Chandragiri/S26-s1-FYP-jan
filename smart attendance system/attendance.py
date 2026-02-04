#!/usr/bin/env python3
"""
Smart Attendance System - Real-time Recognition
Uses OpenCV + PCA + SVM
"""

import os
import cv2
import numpy as np
import pickle
import json
from datetime import datetime
from fpdf import FPDF

MODEL_PATH = "face_model.pkl"
ATTENDANCE_RECORDS_PATH = "../attendance_records.json"
IMAGE_SIZE = (128, 128)
CONFIDENCE_THRESHOLD = 0.65


class AttendanceSystem:
    def __init__(self):
        self.model = None
        self.face_cascade = None
        self.marked_today = {}
        self.today = datetime.now().strftime("%Y-%m-%d")
        
    def load_model(self):
        if not os.path.exists(MODEL_PATH):
            print("Error: Model not found. Run 'python train_model.py' first.")
            return False
        
        with open(MODEL_PATH, 'rb') as f:
            self.model = pickle.load(f)
        
        self.face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )
        self.eye_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_eye.xml'
        )
        
        print(f"Model loaded. Accuracy: {self.model['accuracy']*100:.1f}%")
        print(f"Students: {list(self.model['label_encoder'].classes_)}")
        return True
    
    def is_valid_face(self, face_gray):
        """Check if detected region contains eyes (validates it's a real face)."""
        eyes = self.eye_cascade.detectMultiScale(face_gray, 1.1, 3, minSize=(20, 20))
        return len(eyes) >= 1
    
    def preprocess_face(self, face_gray):
        """Preprocess face for prediction."""
        face = cv2.resize(face_gray, IMAGE_SIZE)
        face = cv2.equalizeHist(face)
        return face.flatten().reshape(1, -1)
    
    def predict(self, face_gray):
        """Predict using PCA + SVM."""
        features = self.preprocess_face(face_gray)
        features_pca = self.model['pca'].transform(features)
        
        prediction = self.model['svm'].predict(features_pca)[0]
        probabilities = self.model['svm'].predict_proba(features_pca)[0]
        confidence = max(probabilities)
        
        name = self.model['label_encoder'].inverse_transform([prediction])[0]
        return name, confidence
    
    def mark_attendance(self, name):
        if name in self.marked_today:
            return False
        
        time_now = datetime.now().strftime("%H:%M:%S")
        self.marked_today[name] = time_now
        print(f"✓ MARKED: {name} at {time_now}")
        return True
    
    def save_pdf(self):
        if not self.marked_today:
            print("No attendance to save.")
            return
        
        pdf = FPDF()
        pdf.add_page()
        pdf.set_font("Arial", "B", 16)
        pdf.cell(0, 10, "ATTENDANCE REPORT", ln=True, align="C")
        pdf.ln(5)
        
        pdf.set_font("Arial", "", 12)
        pdf.cell(0, 10, f"Date: {self.today}", ln=True)
        pdf.cell(0, 10, f"Total Present: {len(self.marked_today)}", ln=True)
        pdf.ln(5)
        
        pdf.set_font("Arial", "B", 12)
        pdf.cell(60, 10, "S.No", border=1, align="C")
        pdf.cell(80, 10, "Name", border=1, align="C")
        pdf.cell(50, 10, "Time", border=1, align="C")
        pdf.ln()
        
        pdf.set_font("Arial", "", 11)
        for i, (name, time) in enumerate(sorted(self.marked_today.items()), 1):
            pdf.cell(60, 10, str(i), border=1, align="C")
            pdf.cell(80, 10, name, border=1, align="C")
            pdf.cell(50, 10, time, border=1, align="C")
            pdf.ln()
        
        filename = f"attendance_{self.today}.pdf"
        pdf.output(filename)
        print(f"PDF saved: {filename}")
    
    def save_to_json(self):
        """Save attendance data to JSON file for API access"""
        try:
            # Load existing records
            if os.path.exists(ATTENDANCE_RECORDS_PATH):
                with open(ATTENDANCE_RECORDS_PATH, 'r') as f:
                    records = json.load(f)
            else:
                records = []
            
            # Add today's record
            attendance_record = {
                "date": self.today,
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                "total_present": len(self.marked_today),
                "students": [
                    {"name": name, "time": time}
                    for name, time in sorted(self.marked_today.items())
                ]
            }
            
            # Check if record for today already exists
            existing_index = None
            for i, record in enumerate(records):
                if record["date"] == self.today:
                    existing_index = i
                    break
            
            if existing_index is not None:
                # Update existing record
                records[existing_index] = attendance_record
            else:
                # Add new record
                records.append(attendance_record)
            
            # Save back to file
            with open(ATTENDANCE_RECORDS_PATH, 'w') as f:
                json.dump(records, f, indent=2)
            
            print(f"Attendance data saved to {ATTENDANCE_RECORDS_PATH}")
            
        except Exception as e:
            print(f"Error saving attendance data: {e}")
    
    def run(self):
        if not self.load_model():
            return
        
        print("\n" + "=" * 40)
        print("ATTENDANCE SYSTEM (PCA + SVM)")
        print("Press 'q' to quit, 's' for summary")
        print("=" * 40 + "\n")
        
        cap = cv2.VideoCapture(0)
        if not cap.isOpened():
            print("Error: Cannot open camera")
            return
        
        while True:
            ret, frame = cap.read()
            if not ret:
                break
            
            frame = cv2.flip(frame, 1)
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            
            # Detect faces
            faces = self.face_cascade.detectMultiScale(
                gray, scaleFactor=1.1, minNeighbors=5, minSize=(100, 100)
            )
            
            for (x, y, w, h) in faces:
                # Check aspect ratio (face should be roughly square)
                aspect = w / h
                if aspect < 0.7 or aspect > 1.4:
                    continue
                
                face_gray = gray[y:y+h, x:x+w]
                name, confidence = self.predict(face_gray)
                
                if confidence >= CONFIDENCE_THRESHOLD:
                    is_new = name not in self.marked_today
                    if is_new:
                        self.mark_attendance(name)
                    color = (0, 255, 0) if is_new else (255, 165, 0)
                else:
                    color = (0, 0, 255)
                    name = "Unknown"
                
                cv2.rectangle(frame, (x, y), (x+w, y+h), color, 2)
                cv2.putText(frame, f"{name} ({confidence*100:.0f}%)", 
                           (x, y-10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)
            
            # Overlay
            cv2.rectangle(frame, (5, 5), (300, 60), (0, 0, 0), -1)
            cv2.putText(frame, f"Marked: {len(self.marked_today)} | 'q' quit", 
                       (10, 40), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
            
            cv2.imshow('Smart Attendance (PCA+SVM)', frame)
            
            key = cv2.waitKey(1) & 0xFF
            if key == ord('q'):
                break
            elif key == ord('s'):
                print(f"\nMarked: {list(self.marked_today.keys())}")
        
        cap.release()
        cv2.destroyAllWindows()
        self.save_pdf()
        self.save_to_json()
        
        print(f"\nTotal marked: {len(self.marked_today)}")


def main():
    system = AttendanceSystem()
    system.run()


if __name__ == "__main__":
    main()
