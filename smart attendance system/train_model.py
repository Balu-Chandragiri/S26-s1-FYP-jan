#!/usr/bin/env python3
"""
Smart Attendance System - ML Training Module
Uses OpenCV Haar Cascade + PCA + SVM
"""

import os
import cv2
import numpy as np
import pickle
from sklearn.svm import SVC
from sklearn.decomposition import PCA
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(os.path.dirname(SCRIPT_DIR), "dataset")
MODEL_PATH = "face_model.pkl"
IMAGE_SIZE = (128, 128)

face_cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
)


def extract_face(image_path):
    """Extract face from image using Haar cascade."""
    img = cv2.imread(image_path)
    if img is None:
        return None, "failed to read"
    
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    # Try multiple detection settings
    faces = face_cascade.detectMultiScale(gray, 1.1, 4, minSize=(30, 30))
    
    if len(faces) == 0:
        # Try with more lenient settings
        faces = face_cascade.detectMultiScale(gray, 1.05, 3, minSize=(20, 20))
    
    if len(faces) == 0:
        # Use center crop as fallback
        h, w = gray.shape
        size = min(h, w) * 3 // 4
        y1, x1 = (h - size) // 2, (w - size) // 2
        face = gray[y1:y1+size, x1:x1+size]
        detected = False
    else:
        x, y, w, h = max(faces, key=lambda f: f[2] * f[3])
        face = gray[y:y+h, x:x+w]
        detected = True
    
    face = cv2.resize(face, IMAGE_SIZE)
    face = cv2.equalizeHist(face)
    return face.flatten(), detected


def load_dataset():
    """Load dataset and extract features."""
    features = []
    labels = []
    
    if not os.path.exists(DATASET_PATH):
        print(f"Error: Dataset not found: {DATASET_PATH}")
        return None, None
    
    students = [f for f in os.listdir(DATASET_PATH) 
                if os.path.isdir(os.path.join(DATASET_PATH, f)) and not f.startswith('.')]
    
    if len(students) < 2:
        print("Error: Need at least 2 students")
        return None, None
    
    print(f"Found {len(students)} students")
    
    for student in students:
        folder = os.path.join(DATASET_PATH, student)
        images = [f for f in os.listdir(folder) 
                  if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
        
        count = 0
        detected_count = 0
        failed = []
        for img_file in images:
            img_path = os.path.join(folder, img_file)
            result = extract_face(img_path)
            
            if result[0] is not None:
                features.append(result[0])
                labels.append(student)
                count += 1
                if result[1] == True:
                    detected_count += 1
            else:
                failed.append(img_file)
        
        print(f"  {student}: {count}/{len(images)} loaded ({detected_count} faces detected)")
        if failed:
            print(f"    Failed: {failed[:5]}{'...' if len(failed) > 5 else ''}")
    
    return np.array(features), labels


def train_model(X, labels):
    """Train PCA + SVM model."""
    print("\n" + "=" * 50)
    print("TRAINING ML MODEL")
    print("Algorithm: PCA + SVM (RBF Kernel)")
    print("=" * 50)
    
    # Encode labels
    label_encoder = LabelEncoder()
    y = label_encoder.fit_transform(labels)
    
    print(f"\nClasses: {list(label_encoder.classes_)}")
    print(f"Total samples: {len(X)}")
    print(f"Feature dimensions: {X.shape[1]}")
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print(f"Training samples: {len(X_train)}")
    print(f"Testing samples: {len(X_test)}")
    
    # PCA
    n_components = min(50, X_train.shape[0] - 1)
    print(f"\n[PCA] Reducing {X.shape[1]} → {n_components} dimensions")
    
    pca = PCA(n_components=n_components, whiten=True)
    X_train_pca = pca.fit_transform(X_train)
    X_test_pca = pca.transform(X_test)
    
    variance = sum(pca.explained_variance_ratio_) * 100
    print(f"[PCA] Variance retained: {variance:.1f}%")
    
    # SVM
    print("\n[SVM] Training with RBF kernel...")
    svm = SVC(kernel='rbf', C=10, gamma='scale', probability=True)
    svm.fit(X_train_pca, y_train)
    
    # Evaluate
    y_pred = svm.predict(X_test_pca)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"\n{'=' * 50}")
    print(f"TEST ACCURACY: {accuracy * 100:.2f}%")
    print(f"{'=' * 50}")
    
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=label_encoder.classes_))
    
    return {
        'pca': pca,
        'svm': svm,
        'label_encoder': label_encoder,
        'accuracy': accuracy
    }


def main():
    print("=" * 50)
    print("SMART ATTENDANCE SYSTEM - TRAINING")
    print("=" * 50)
    
    X, labels = load_dataset()
    
    if X is None or len(X) < 4:
        print("Error: Need more training data")
        return
    
    model = train_model(X, labels)
    
    with open(MODEL_PATH, 'wb') as f:
        pickle.dump(model, f)
    
    print(f"\nModel saved: {MODEL_PATH}")
    print("\nRun 'python attendance.py' to start attendance system")


if __name__ == "__main__":
    main()
