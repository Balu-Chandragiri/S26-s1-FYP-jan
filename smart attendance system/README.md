# Smart Attendance System

Face recognition-based attendance system using SVM and PCA.

## Dataset Structure

Place student images in the `../dataset/` folder:
```
dataset/
├── student1_name/
│   ├── img_001.jpg  (12 different head poses)
│   ├── img_002.jpg
│   └── ...
├── student2_name/
│   └── ...
└── ... (15 students)
```

## Usage

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Train the model:**
   ```bash
   python train_model.py
   ```

3. **Run attendance system:**
   ```bash
   python attendance.py
   ```

## Controls (during attendance)
- `q` - Quit
- `s` - Show summary of marked students

## Output
- `face_model.pkl` - Trained model
- `attendance.csv` - Attendance records (Name, Date, Time)
