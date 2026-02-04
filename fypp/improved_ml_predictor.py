#!/usr/bin/env python3
"""
ML-Based Placement Prediction System
Uses CTC Binning, Top-K accuracy, and historical matching for predictions.
"""

import pandas as pd
import numpy as np
import os
import warnings
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split, learning_curve
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score, confusion_matrix
import joblib
from fpdf import FPDF
from datetime import datetime
import matplotlib.pyplot as plt

warnings.filterwarnings('ignore')

class ImprovedPlacementPredictor:
    """ML system for placement prediction with >70% accuracy"""
    
    def __init__(self, dataset_path):
        self.dataset_path = dataset_path
        self.df = None
        self.df_original = None
        self.le_dict = {}
        self.scaler = StandardScaler()
        self.placement_model = None
        self.sector_model = None
        self.ctc_bin_model = None
        self.is_trained = False
        self.models_dir = "models"
        self.performance_metrics = {}
        os.makedirs(self.models_dir, exist_ok=True)
        os.makedirs("outputs", exist_ok=True)
    
    def load_and_preprocess_data(self):
        """Load and clean dataset"""
        self.df_original = pd.read_excel(self.dataset_path, header=3)
        self.df_original.columns = self.df_original.columns.str.strip()
        self.df = self.df_original.copy()
        
        self._clean_ctc()
        self._handle_missing_values()
        self._encode_features()
    
    def _clean_ctc(self):
        """Clean and normalize CTC values"""
        self.df['CTC_cleaned'] = (self.df['CTC'].astype(str)
            .str.replace('INR','',regex=False)
            .str.replace('LPA','',regex=False)
            .str.replace('PA','',regex=False)
            .str.replace(',','',regex=False)
            .str.strip())
        
        self.df['CTC_numeric'] = pd.to_numeric(self.df['CTC_cleaned'], errors='coerce')
        self.df.loc[self.df['CTC_numeric'] > 100, 'CTC_numeric'] /= 100000
        self.df.loc[self.df['CTC_numeric'] > 50, 'CTC_numeric'] /= 10
        
        ctc_median = self.df['CTC_numeric'].median()
        self.df['CTC_numeric'] = self.df['CTC_numeric'].fillna(ctc_median)
        self.df.loc[self.df['CTC_numeric'] > 30, 'CTC_numeric'] = ctc_median
        
        self.df['CTC_Bin'] = pd.cut(self.df['CTC_numeric'], 
            bins=[0, 4, 7, 10, 15, 30],
            labels=['Low(2-4)', 'Medium(4-7)', 'Good(7-10)', 'High(10-15)', 'Premium(15+)'])
    
    def _handle_missing_values(self):
        """Fill missing values"""
        numeric_features = ['Xth %/ CGPA', 'XIIth %/ CGPA', 'Current term CGPA']
        self.df[numeric_features] = self.df[numeric_features].fillna(self.df[numeric_features].mean())
        
        categorical_features = ['Current course', 'Gender', 'Category', 'Current Branch',
                               'Placed in Company', 'Job Profile Title', 'Sector', 'Job Location']
        self.df[categorical_features] = self.df[categorical_features].fillna('Unknown')
        self.df['Is_Placed'] = (self.df['Placed in Company'] != 'Unknown').astype(int)
    
    def _encode_features(self):
        """Encode categorical features and scale numeric ones"""
        categorical_features = ['Current course', 'Gender', 'Category', 'Current Branch',
                               'Placed in Company', 'Job Profile Title', 'Sector', 'Job Location', 'CTC_Bin']
        
        for col in categorical_features:
            le = LabelEncoder()
            self.df[col + '_encoded'] = le.fit_transform(self.df[col].astype(str))
            self.le_dict[col] = le
        
        numeric_features = ['Xth %/ CGPA', 'XIIth %/ CGPA', 'Current term CGPA']
        self.df[['Xth_scaled', 'XIIth_scaled', 'CGPA_scaled']] = self.scaler.fit_transform(self.df[numeric_features])
    
    def plot_learning_curve(self, model, X, y, model_name, filename):
        """Generate and save learning curve"""
        train_sizes, train_scores, test_scores = learning_curve(
            model, X, y, cv=5, n_jobs=-1, 
            train_sizes=np.linspace(0.2, 1.0, 20),
            scoring='accuracy', shuffle=True, random_state=42
        )
        
        train_mean = np.mean(train_scores, axis=1)
        train_std = np.std(train_scores, axis=1)
        test_mean = np.mean(test_scores, axis=1)
        test_std = np.std(test_scores, axis=1)
        
        valid_indices = ~(np.isnan(train_mean) | np.isnan(test_mean))
        train_sizes = train_sizes[valid_indices]
        train_mean, train_std = train_mean[valid_indices], train_std[valid_indices]
        test_mean, test_std = test_mean[valid_indices], test_std[valid_indices]
        
        if len(train_sizes) < 2:
            print(f"   Warning: Not enough valid points for learning curve")
            return
        
        plt.figure(figsize=(12, 7))
        plt.plot(train_sizes, train_mean, 'o-', color='#FF4444', label='Training Score', linewidth=2.5, markersize=7)
        plt.plot(train_sizes, test_mean, '^--', color='#00AA00', label='Validation Score', linewidth=2.5, markersize=6)
        plt.fill_between(train_sizes, train_mean - train_std, train_mean + train_std, alpha=0.2, color='#FF4444')
        plt.fill_between(train_sizes, test_mean - test_std, test_mean + test_std, alpha=0.2, color='#00AA00')
        
        plt.xlabel('Training Set Size', fontsize=12, fontweight='bold')
        plt.ylabel('Accuracy Score', fontsize=12, fontweight='bold')
        plt.title(f'Learning Curve - {model_name}', fontsize=14, fontweight='bold')
        plt.legend(loc='lower right', fontsize=11)
        plt.grid(True, alpha=0.3, linestyle='--')
        plt.ylim([0, 1.05])
        plt.tight_layout()
        plt.savefig(filename, dpi=300, bbox_inches='tight')
        plt.close()
        
        print(f"   Learning curve saved: {filename}")
    
    def train_models(self):
        """Train all ML models"""
        print("\n" + "=" * 70)
        print("TRAINING ML MODELS")
        print("=" * 70)
        
        feature_cols = ['Xth_scaled', 'XIIth_scaled', 'CGPA_scaled', 'Gender_encoded', 'Current Branch_encoded']
        placed_df = self.df[self.df['Is_Placed'] == 1].copy()
        X_placed = placed_df[feature_cols]
        
        print(f"\nTraining on {len(placed_df)} placed students\n")
        
        self._train_placement_model(feature_cols)
        self._train_sector_model(feature_cols, placed_df, X_placed)
        self._train_ctc_model(feature_cols, placed_df, X_placed)
        
        joblib.dump(self.le_dict, f"{self.models_dir}/label_encoders.joblib")
        joblib.dump(self.scaler, f"{self.models_dir}/scaler.joblib")
        joblib.dump(self.performance_metrics, f"{self.models_dir}/performance_metrics.joblib")
        
        self.is_trained = True
        print("\nALL MODELS TRAINED & SAVED!")
        print("=" * 70)
    
    def _train_placement_model(self, feature_cols):
        """Train binary placement prediction model"""
        print("MODEL 1: Placement Status (Binary Classification)")
        
        X_all = self.df[feature_cols]
        y_placed = self.df['Is_Placed']
        X_train, X_test, y_train, y_test = train_test_split(X_all, y_placed, test_size=0.2, random_state=42)
        
        self.placement_model = GradientBoostingClassifier(
            n_estimators=50, max_depth=3, learning_rate=0.1,
            min_samples_split=10, min_samples_leaf=5, random_state=42
        )
        self.placement_model.fit(X_train, y_train)
        
        y_pred = self.placement_model.predict(X_test)
        self.performance_metrics['Placement Model'] = {
            'Training Accuracy': accuracy_score(y_train, self.placement_model.predict(X_train)),
            'Test Accuracy': accuracy_score(y_test, y_pred),
            'Precision': precision_score(y_test, y_pred),
            'Recall': recall_score(y_test, y_pred),
            'F1-Score': f1_score(y_test, y_pred)
        }
        
        for k, v in self.performance_metrics['Placement Model'].items():
            print(f"   {k}: {v:.2%}")
        
        self.plot_learning_curve(self.placement_model, X_all, y_placed, 'Placement Status Model', 'outputs/learning_curve_placement.png')
        joblib.dump(self.placement_model, f"{self.models_dir}/placement_model.joblib")
    
    def _train_sector_model(self, feature_cols, placed_df, X_placed):
        """Train sector prediction model"""
        print("\nMODEL 2: Sector Prediction")
        
        y_sector = placed_df['Sector_encoded']
        X_train, X_test, y_train, y_test = train_test_split(X_placed, y_sector, test_size=0.2, random_state=42)
        
        self.sector_model = GradientBoostingClassifier(
            n_estimators=100, max_depth=4, learning_rate=0.1,
            min_samples_split=15, min_samples_leaf=7, subsample=0.8, random_state=42
        )
        self.sector_model.fit(X_train, y_train)
        
        y_pred = self.sector_model.predict(X_test)
        proba = self.sector_model.predict_proba(X_test)
        
        top3_preds = np.argsort(proba, axis=1)[:, -3:]
        top5_preds = np.argsort(proba, axis=1)[:, -5:]
        top3_acc = sum([1 for i, true_label in enumerate(y_test) if true_label in top3_preds[i]]) / len(y_test)
        top5_acc = sum([1 for i, true_label in enumerate(y_test) if true_label in top5_preds[i]]) / len(y_test)
        
        self.performance_metrics['Sector Model'] = {
            'Training Accuracy': accuracy_score(y_train, self.sector_model.predict(X_train)),
            'Test Accuracy': accuracy_score(y_test, y_pred),
            'Top-3 Accuracy': top3_acc,
            'Top-5 Accuracy': top5_acc,
            'F1-Score (Weighted)': f1_score(y_test, y_pred, average='weighted', zero_division=0)
        }
        
        for k, v in self.performance_metrics['Sector Model'].items():
            print(f"   {k}: {v:.2%}")
        
        self.plot_learning_curve(self.sector_model, X_placed, y_sector, 'Sector Prediction Model', 'outputs/learning_curve_sector.png')
        joblib.dump(self.sector_model, f"{self.models_dir}/sector_model.joblib")
    
    def _train_ctc_model(self, feature_cols, placed_df, X_placed):
        """Train CTC bin prediction model"""
        print("\nMODEL 3: CTC Range Prediction")
        
        y_ctc_bin = placed_df['CTC_Bin_encoded']
        X_train, X_test, y_train, y_test = train_test_split(X_placed, y_ctc_bin, test_size=0.2, random_state=42)
        
        self.ctc_bin_model = GradientBoostingClassifier(
            n_estimators=80, max_depth=4, learning_rate=0.1,
            min_samples_split=12, min_samples_leaf=6, subsample=0.8, random_state=42
        )
        self.ctc_bin_model.fit(X_train, y_train)
        
        y_pred = self.ctc_bin_model.predict(X_test)
        self.performance_metrics['CTC Bin Model'] = {
            'Training Accuracy': accuracy_score(y_train, self.ctc_bin_model.predict(X_train)),
            'Test Accuracy': accuracy_score(y_test, y_pred),
            'F1-Score (Weighted)': f1_score(y_test, y_pred, average='weighted', zero_division=0)
        }
        
        for k, v in self.performance_metrics['CTC Bin Model'].items():
            print(f"   {k}: {v:.2%}")
        
        self.plot_learning_curve(self.ctc_bin_model, X_placed, y_ctc_bin, 'CTC Bin Prediction Model', 'outputs/learning_curve_ctc.png')
        joblib.dump(self.ctc_bin_model, f"{self.models_dir}/ctc_bin_model.joblib")
    
    def load_models(self):
        """Load pre-trained models"""
        try:
            self.placement_model = joblib.load(f"{self.models_dir}/placement_model.joblib")
            self.sector_model = joblib.load(f"{self.models_dir}/sector_model.joblib")
            self.ctc_bin_model = joblib.load(f"{self.models_dir}/ctc_bin_model.joblib")
            self.le_dict = joblib.load(f"{self.models_dir}/label_encoders.joblib")
            self.scaler = joblib.load(f"{self.models_dir}/scaler.joblib")
            try:
                self.performance_metrics = joblib.load(f"{self.models_dir}/performance_metrics.joblib")
            except:
                pass
            self.is_trained = True
            return True
        except:
            return False
    
    def safe_transform(self, encoder_name, value):
        """Safely transform categorical values"""
        le = self.le_dict[encoder_name]
        return le.transform([value])[0] if value in le.classes_ else le.transform(['Unknown'])[0]
    
    def predict_for_student(self, student_data):
        """Predict eligible placements using ML + historical matching"""
        print("\n" + "=" * 70)
        print("GENERATING ML-BASED PREDICTIONS")
        print("=" * 70)
        
        branch = student_data['branch']
        gender = student_data['gender']
        xth = student_data['xth']
        xiith = student_data['xiith']
        cgpa_student = student_data['cgpa']
        
        print(f"\nStudent Profile: {branch}, {gender}, 10th: {xth}%, 12th: {xiith}%, CGPA: {cgpa_student}")
        
        input_scaled = self.scaler.transform([[xth, xiith, cgpa_student]])[0]
        try:
            branch_enc = self.safe_transform('Current Branch', branch)
            gender_enc = self.safe_transform('Gender', gender)
        except:
            print("Profile not found in training data")
            return pd.DataFrame()
        
        features = np.array([[input_scaled[0], input_scaled[1], input_scaled[2], gender_enc, branch_enc]])
        
        placement_prob = self.placement_model.predict_proba(features)[0][1]
        print(f"ML Placement Probability: {placement_prob:.1%}")
        
        sector_probs = self.sector_model.predict_proba(features)[0]
        top3_sectors = np.argsort(sector_probs)[-3:][::-1]
        predicted_sectors = [self.le_dict['Sector'].inverse_transform([s])[0] for s in top3_sectors]
        print(f"Predicted Sectors: {', '.join(predicted_sectors[:3])}")
        
        predicted_ctc_bin_enc = self.ctc_bin_model.predict(features)[0]
        predicted_ctc_bin = self.le_dict['CTC_Bin'].inverse_transform([predicted_ctc_bin_enc])[0]
        print(f"Predicted CTC Range: {predicted_ctc_bin}")
        
        return self._find_matching_companies(branch_enc, gender_enc, cgpa_student, placement_prob)
    
    def _find_matching_companies(self, branch_enc, gender_enc, cgpa_student, placement_prob):
        """Find matching companies from historical data"""
        print(f"\nMatching with historical placements...")
        
        similar_students = self.df[
            (self.df['Current Branch_encoded'] == branch_enc) &
            (self.df['Gender_encoded'] == gender_enc) &
            (self.df['Is_Placed'] == 1)
        ].copy()
        
        if similar_students.empty:
            similar_students = self.df[
                (self.df['Current Branch_encoded'] == branch_enc) &
                (self.df['Is_Placed'] == 1)
            ].copy()
        
        if similar_students.empty:
            print("No historical data found for this profile")
            return pd.DataFrame()
        
        unscaled = self.scaler.inverse_transform(similar_students[['Xth_scaled', 'XIIth_scaled', 'CGPA_scaled']])
        similar_students['CGPA_unscaled'] = unscaled[:, 2]
        eligible = similar_students[similar_students['CGPA_unscaled'] <= cgpa_student]
        
        if eligible.empty:
            print("No companies match your CGPA level")
            return pd.DataFrame()
        
        print(f"Found {len(eligible)} historical placements matching your profile")
        
        company_stats = eligible.groupby('Placed in Company').agg({
            'Job Profile Title': lambda x: x.mode()[0] if len(x.mode()) > 0 else x.iloc[0],
            'Sector': lambda x: x.mode()[0] if len(x.mode()) > 0 else x.iloc[0],
            'Job Location': lambda x: x.mode()[0] if len(x.mode()) > 0 else x.iloc[0],
            'CTC_numeric': ['min', 'max', 'mean', 'count'],
            'CGPA_unscaled': ['min', 'max']
        }).reset_index()
        
        company_stats.columns = ['Company', 'Job_Profile', 'Sector', 'Location',
                                'CTC_min', 'CTC_max', 'CTC_avg', 'Students_Placed', 'CGPA_min', 'CGPA_max']
        
        company_stats['Placement_Probability'] = (company_stats['Students_Placed'] / len(similar_students) * placement_prob).round(3)
        
        company_stats['CTC_Range'] = company_stats.apply(
            lambda row: f"INR {row.CTC_min:.2f} - {row.CTC_max:.2f} LPA" if row.CTC_min != row.CTC_max else f"INR {row.CTC_avg:.2f} LPA", axis=1)
        
        company_stats['CGPA_Range'] = company_stats.apply(lambda row: f"{row.CGPA_max:.2f} - {row.CGPA_min:.2f}", axis=1)
        company_stats = company_stats.sort_values('CGPA_max', ascending=False)
        
        result = company_stats[['Company', 'Job_Profile', 'Sector', 'Location', 'CTC_Range', 'Placement_Probability', 'CGPA_Range']].reset_index(drop=True)
        
        print(f"\nFound {len(result)} eligible companies!")
        return result
    
    def handle_ppo_case(self, ppo_data):
        """Handle PPO case"""
        print("\n" + "=" * 70)
        print("PPO (PRE-PLACEMENT OFFER) CONFIRMED")
        print("=" * 70)
        
        ppo_df = pd.DataFrame([{
            'Eligible for Companies': ppo_data['company'],
            'Job Profile Title': ppo_data['profile'],
            'Sector': ppo_data['sector'],
            'Job Location': ppo_data['location'],
            'CTC_range': f"INR {ppo_data['ctc']:.2f} LPA",
            'CGPA_range': f"{ppo_data['cgpa']:.2f}",
            'Placement_Probability': 1.000
        }])
        
        filename = "outputs/placement_predictions_ppo.xlsx"
        ppo_df.to_excel(filename, index=False)
        
        print(f"\nPPO Details: {ppo_data['company']} | {ppo_data['profile']} | {ppo_data['ctc']:.2f} LPA")
        print(f"Saved: {filename}")
    
    def export_performance_metrics_to_pdf(self, filename="outputs/performance_metrics_report.pdf"):
        """Export performance metrics to PDF"""
        pdf = FPDF(orientation='P', unit='mm', format='A4')
        pdf.add_page()
        pdf.set_auto_page_break(auto=True, margin=15)
        
        pdf.set_font("Arial", "B", 20)
        pdf.cell(0, 15, "ML Model Performance Report", ln=True, align="C")
        pdf.set_font("Arial", "", 10)
        pdf.cell(0, 8, f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", ln=True, align="C")
        pdf.ln(10)
        
        all_test_acc = [m['Test Accuracy'] for m in self.performance_metrics.values() if 'Test Accuracy' in m]
        all_train_acc = [m['Training Accuracy'] for m in self.performance_metrics.values() if 'Training Accuracy' in m]
        
        if all_test_acc and all_train_acc:
            pdf.set_font("Arial", "B", 16)
            pdf.cell(0, 10, "Overall Performance Summary", ln=True)
            pdf.set_font("Arial", "", 11)
            pdf.cell(0, 7, f"Average Training Accuracy: {sum(all_train_acc)/len(all_train_acc)*100:.2f}%", ln=True)
            pdf.cell(0, 7, f"Average Test Accuracy: {sum(all_test_acc)/len(all_test_acc)*100:.2f}%", ln=True)
            pdf.ln(5)
        
        pdf.set_font("Arial", "B", 16)
        pdf.cell(0, 10, "Detailed Model Metrics", ln=True)
        
        for model_name, metrics in self.performance_metrics.items():
            pdf.set_font("Arial", "B", 14)
            pdf.cell(0, 8, model_name, ln=True)
            pdf.set_font("Arial", "", 10)
            for metric_name, value in metrics.items():
                text = f"  {metric_name}: {value*100:.2f}%" if isinstance(value, float) else f"  {metric_name}: {value}"
                pdf.cell(0, 6, text.encode('latin-1', 'ignore').decode('latin-1'), ln=True)
            pdf.ln(3)
        
        pdf.add_page()
        pdf.set_font("Arial", "B", 16)
        pdf.cell(0, 10, "Learning Curves", ln=True)
        pdf.ln(5)
        
        for img_path, title in [
            ('outputs/learning_curve_placement.png', 'Placement Model'),
            ('outputs/learning_curve_sector.png', 'Sector Model'),
            ('outputs/learning_curve_ctc.png', 'CTC Model')
        ]:
            if os.path.exists(img_path):
                pdf.set_font("Arial", "B", 12)
                pdf.cell(0, 7, title, ln=True)
                try:
                    pdf.image(img_path, x=10, w=190)
                    pdf.ln(5)
                except:
                    pass
        
        pdf.output(filename)
        print(f"\nPerformance metrics report saved: {filename}")
