# FYP S26 S1 - Smart Campus Management System

A comprehensive web application for campus management including ML-powered placement prediction and smart attendance system.

## 🌐 Live Demo

**Frontend:** Coming soon (Vercel)  
**Backend API:** Coming soon (Render)

## ✨ Features

### 🎓 Student Dashboard
- View academic summary and course information
- ML-powered placement prediction
- PPO (Pre-Placement Offer) management
- View predicted companies and packages

### 👨‍🏫 Professor Dashboard
- Take attendance using AI face recognition
- View attendance history
- Manage classes and schedules
- Track student performance

### 🤖 ML Placement Predictor
- Predicts placement probability based on:
  - Academic performance (10th, 12th, CGPA)
  - Branch and gender
  - Internship experience
- Suggests suitable companies and expected packages
- Real-time eligibility checking

###📸 Smart Attendance System
- Face recognition-based attendance
- Automated attendance marking
- PDF report generation
- Local webcam integration (OpenCV)

## 🛠️ Tech Stack

**Frontend:**
- React + Vite
- Tailwind CSS
- Lucide React Icons

**Backend:**
- Flask (Python)
- Scikit-learn (ML models)
- OpenCV (Face recognition)
- Pandas, NumPy

**Deployment:**
- Frontend: Vercel
- Backend: Render
- Version Control: Git + GitHub

## 🚀 Local Development

### Prerequisites
- Node.js 18+
- Python 3.11+
- Webcam (for attendance system)

### Frontend Setup
```bash
cd client
npm install
npm run dev
```
Access at: `http://localhost:5176`

### Backend Setup
```bash
cd fypp
pip install -r requirements.txt
python3 api.py
```
Access at: `http://localhost:5001`

### Environment Variables

**Frontend (`client/.env`):**
```
VITE_API_URL=http://localhost:5001/api
```

**For Local Network Access:**
Update to your local IP (e.g., `http://192.168.x.x:5001/api`)

## 📱 Access on Multiple Devices

See [QUICKSTART.md](QUICKSTART.md) for local network access and [DEPLOYMENT.md](DEPLOYMENT.md) for cloud deployment.

## ⚠️ Known Limitations

- **Attendance System:** Camera-based attendance requires local deployment (cannot run on cloud servers)
- **ML Models:** Large model files not included in Git (must be trained locally or uploaded separately)
- **Data Persistence:** Attendance records stored locally in JSON format

## 🔐 Default Credentials

**Student:**
- Email: `student@example.com`
- Password: `password`

**Professor:**
- Email: `professor@example.com`  
- Password: `password`

## 📂 Project Structure

```
FYP S26 S1/
├── client/              # React frontend
│   ├── src/
│   │   ├── pages/      # Dashboard pages
│   │   └── components/ # Reusable components
│   └── public/
├── fypp/               # Flask backend + ML
│   ├── api.py         # Main API file
│   ├── improved_ml_predictor.py
│   └── requirements.txt
└── smart attendance system/
    └── attendance.py   # OpenCV face recognition
```

## 📄 License

This project is part of Final Year Project (FYP) S26 S1.

## 👥 Contributors

VNIT Nagpur - Semester 6 FYP Team

---

**Last Updated:** February 2026
