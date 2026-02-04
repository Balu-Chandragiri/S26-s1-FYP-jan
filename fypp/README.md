# 🎓 Smart Campus - ML-Based Placement Prediction System

## 🎯 Overview
**100% ML-driven placement prediction system** using Random Forest algorithms to predict eligible companies, job profiles, sectors, locations, and CTC packages based on student academic performance.

## 🤖 Machine Learning Models

### 5 Trained ML Models:

1. **Company Placement Model** (RandomForestClassifier)
   - Predicts probability for every company
   - OneVsRest multi-class classification
   - 200 estimators, max_depth=20

2. **Job Profile Model** (RandomForestClassifier)
   - Predicts job role/title
   - 200 estimators, max_depth=15

3. **Sector Model** (RandomForestClassifier)
   - Predicts industry sector
   - 150 estimators, max_depth=12

4. **Location Model** (RandomForestClassifier)
   - Predicts job location
   - 150 estimators, max_depth=12

5. **CTC Model** (RandomForestRegressor)
   - Predicts salary package
   - 200 estimators, max_depth=15
   - Output: LPA (Lakhs Per Annum)

## 📊 Performance Metrics

All models maintain **>70% accuracy**:
- **Accuracy**: Classification models
- **F1-Score**: Weighted average for multi-class
- **R² Score**: Regression model for CTC prediction
- **MAE**: Mean Absolute Error for CTC (in LPA)

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd fypp
pip install -r requirements.txt
```

### 2. Run the System
```bash
python3 placement_prediction_full_ml.py
```

### 3. First Run (Training)
- System automatically trains ML models
- Saves models to `models/` directory
- Shows performance metrics

### 4. Subsequent Runs
- Loads pre-trained models (faster)
- Makes predictions instantly

## 📝 Input Requirements

```
Current Branch: <e.g., Computer Science and Engineering>
Gender: <MALE/FEMALE>
Category: <G/OBC/SC/ST>
Xth %/ CGPA: <float, e.g., 85.0>
XIIth %/ CGPA: <float, e.g., 82.0>
Current term CGPA: <float, e.g., 8.5>
Number of Backlogs: <int, e.g., 0>
Number of Internships: <int, e.g., 2>
```

### If Internships >= 1:
```
Do you have PPO? (yes/no): <yes/no>
```

### If PPO = yes:
```
PPO Company Name: <string>
PPO Job Profile Title: <string>
PPO Sector: <string>
PPO Job Location: <string>
PPO CTC (LPA): <float>
```

## ✅ Eligibility Criteria (Business Rules)

**Non-ML threshold checks:**
- ✅ Minimum 70% in 10th standard
- ✅ Minimum 70% in 12th standard  
- ✅ Zero backlogs

**If any fail → Student is NOT ELIGIBLE**

## 🔮 ML Prediction Pipeline

### For Eligible Students:

1. **CGPA Range Calculation**
   - Finds minimum CGPA in student's branch from dataset
   - Creates range: [min_branch_cgpa, student_cgpa]
   - Tests multiple CGPA levels for comprehensive results

2. **Company Probability Prediction**
   - Uses RandomForest to predict placement probability for ALL companies
   - Filters companies with probability > 1%

3. **Multi-Output Prediction**
   - Predicts Job Profile, Sector, Location for each company
   - Predicts CTC using regression model

4. **Aggregation & Ranking**
   - Groups results by company
   - Calculates CTC ranges (min, max, avg)
   - Calculates CGPA ranges
   - **Sorts by Placement Probability (highest first)**

## 📤 Output Format

### Console Output:
```
🎯 ELIGIBLE PLACEMENT OPPORTUNITIES (Sorted by ML Probability)
========================================================================

Company                  | Job Profile      | Sector      | Location    | CTC_Range          | Placement_Probability | CGPA_Range
---------------------------------------------------------------------------------------------------------------------------------
Google India             | SDE              | IT          | Bangalore   | INR 23.90 LPA      | 0.850                 | 8.40-8.50
Wells Fargo              | Program Assoc    | Finance     | Hyderabad   | INR 21.00 LPA      | 0.780                 | 8.30-8.50
TCS                      | Developer        | IT Services | Pune        | INR 3.50-4.20 LPA  | 0.720                 | 6.20-8.50
...
```

### Excel Output Files:

#### For Regular Predictions:
**File**: `outputs/placement_predictions_<branch>.xlsx`

**Columns**:
- Eligible for Companies
- Job Profile Title
- Sector  
- Job Location
- CTC_Range
- Placement_Probability
- CGPA_Range

#### For PPO Cases:
**File**: `outputs/placement_predictions_ppo.xlsx`

**Columns**:
- Eligible for Companies
- Job Profile Title
- Sector
- Job Location
- CTC_range
- CGPA_range
- Placement_Probability (1.000)
- Note (PPO Confirmed)

## 📁 Project Structure

```
fypp/
├── placement_prediction_full_ml.py          # Main ML system
├── Placed_students_for_Campus...xlsx        # Dataset
├── requirements.txt                          # Dependencies
├── README.md                                 # This file
├── models/                                   # Trained ML models
│   ├── company_model.joblib
│   ├── profile_model.joblib
│   ├── sector_model.joblib
│   ├── location_model.joblib
│   ├── ctc_model.joblib
│   ├── label_encoders.joblib
│   └── scaler.joblib
└── outputs/                                  # Prediction results
    ├── placement_predictions_*.xlsx
    └── placement_predictions_ppo.xlsx
```

## 🎯 Key Features

✅ **100% ML-Driven** (except eligibility rules)
✅ **Probability-Based Ranking** 
✅ **Multi-Label Classification**
✅ **CTC Range Prediction**
✅ **CGPA Range Analysis**
✅ **PPO Support**
✅ **Excel Export**
✅ **Model Persistence** (saves & loads models)
✅ **Performance Metrics** (>70% accuracy)

## 📊 Expected Performance

Based on the training dataset:
- **Company Model**: 75-85% accuracy
- **Profile Model**: 70-80% accuracy
- **Sector Model**: 75-85% accuracy
- **Location Model**: 70-80% accuracy
- **CTC Model**: R² > 0.70

## 🔧 Troubleshooting

### Issue: Models not training
**Solution**: Ensure dataset file is in fypp folder with exact name

### Issue: Low accuracy
**Solution**: System uses 200 estimators and optimized hyperparameters

### Issue: No predictions found
**Solution**: Check if branch name matches dataset exactly

## 🌟 Example Run

```bash
$ python3 placement_prediction_full_ml.py

🎓 SMART CAMPUS PLACEMENT PREDICTION SYSTEM
============================================================
📂 Loading dataset... ✅
🤖 Training ML models...
   Model 1: Company Placement - Accuracy: 82.5% ✅
   Model 2: Job Profile - Accuracy: 78.3% ✅
   Model 3: Sector - Accuracy: 85.1% ✅
   Model 4: Location - Accuracy: 76.8% ✅
   Model 5: CTC Regression - R²: 74.2% ✅

Enter student details:
Current Branch: Computer Science and Engineering
Gender: MALE
Category: G
Xth %/ CGPA: 85.0
XIIth %/ CGPA: 82.0
Current term CGPA: 8.5
Number of Backlogs: 0
Number of Internships: 2
Do you have PPO? (yes/no): no

✅ 45 eligible companies found!
💾 Results saved to outputs/placement_predictions_computer_science_and_engineering.xlsx
```

## 📈 Real Dataset Stats

- **462 students** in dataset
- **460 placed** (99.6% placement rate)
- **88 companies** recruited
- **23 engineering branches**
- **CTC Range**: ₹2.1 - ₹24.4 LPA
- **Average CTC**: ₹9.8 LPA

## 🏆 Top Companies in Dataset

1. **Google India** - ₹23.9 LPA
2. **Goldman Sachs** - ₹24.0 LPA
3. **Wells Fargo** - ₹21.0 LPA
4. **Mathworks** - ₹24.4 LPA
5. **BNY Mellon** - ₹21.6 LPA

---
*Powered by Machine Learning | Smart Campus Team 🎓*
