#!/usr/bin/env python3
"""
Interactive ML Placement Prediction System
Takes user input and predicts eligible placements.
"""

import os
from improved_ml_predictor import ImprovedPlacementPredictor
import warnings
warnings.filterwarnings('ignore')

# Get the directory where this script is located
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))

def main():
    """Main interactive prediction function"""
    dataset_path = os.path.join(SCRIPT_DIR, "Placed_students_for_Campus_Placement_Cycle_2023-24.xlsx")
    predictor = ImprovedPlacementPredictor(dataset_path)
    
    predictor.load_and_preprocess_data()
    
    if not predictor.load_models():
        predictor.train_models()
    
    if predictor.performance_metrics:
        print("\n" + "=" * 60)
        print("MODEL PERFORMANCE")
        print("=" * 60)
        
        all_test_acc = [m['Test Accuracy'] for m in predictor.performance_metrics.values() if 'Test Accuracy' in m]
        all_train_acc = [m['Training Accuracy'] for m in predictor.performance_metrics.values() if 'Training Accuracy' in m]
        
        if all_test_acc and all_train_acc:
            print(f"   Average Training Accuracy: {sum(all_train_acc)/len(all_train_acc):.2%}")
            print(f"   Average Test Accuracy: {sum(all_test_acc)/len(all_test_acc):.2%}")
            print(f"\n   Model Breakdown:")
            print(f"      Placement Model: {predictor.performance_metrics.get('Placement Model', {}).get('Test Accuracy', 0):.2%}")
            print(f"      Sector Model: {predictor.performance_metrics.get('Sector Model', {}).get('Test Accuracy', 0):.2%}")
            print(f"      CTC Model: {predictor.performance_metrics.get('CTC Bin Model', {}).get('Test Accuracy', 0):.2%}")
        print("=" * 60)
    
    print("\nENTER STUDENT DETAILS\n")
    
    try:
        current_branch = input("Current Branch: ").strip()
        gender = input("Gender: ").strip()
        xth = float(input("Xth %/ CGPA: "))
        xiith = float(input("XIIth %/ CGPA: "))
        cgpa = float(input("Current term CGPA: "))
        backlogs = int(input("Number of Backlogs: "))
        internships = int(input("Number of Internships: "))
        
        if xth < 70:
            print("\nNOT ELIGIBLE: Minimum 70% required in 10th standard")
            return
        
        if xiith < 70:
            print("\nNOT ELIGIBLE: Minimum 70% required in 12th standard")
            return
        
        if backlogs > 0:
            print("\nNOT ELIGIBLE: No backlogs allowed for campus placements")
            return
        
        if internships >= 1:
            ppo_response = input("\nDo you have PPO? (yes/no): ").strip().lower()
            
            if ppo_response == 'yes':
                ppo_data = {
                    'company': input("PPO Company Name: ").strip(),
                    'profile': input("PPO Job Profile Title: ").strip(),
                    'sector': input("PPO Sector: ").strip(),
                    'location': input("PPO Job Location: ").strip(),
                    'ctc': float(input("PPO CTC (LPA): ")),
                    'cgpa': cgpa
                }
                predictor.handle_ppo_case(ppo_data)
                print("\nPPO details saved to: outputs/placement_predictions_ppo.xlsx")
                return
        
        student_data = {
            'branch': current_branch,
            'gender': gender,
            'xth': xth,
            'xiith': xiith,
            'cgpa': cgpa,
            'internships': internships
        }
        
        results = predictor.predict_for_student(student_data)
        
        if results.empty:
            print("\nNo eligible placements found for this profile")
            return
        
        excel_filename = f"outputs/placement_predictions_{current_branch.replace(' ', '_').lower()}.xlsx"
        results.to_excel(excel_filename, index=False)
        
        pdf_filename = f"outputs/performance_metrics_{current_branch.replace(' ', '_').lower()}.pdf"
        predictor.export_performance_metrics_to_pdf(filename=pdf_filename)
        
        print("\n" + "=" * 60)
        print("PREDICTION COMPLETED!")
        print("=" * 60)
        print(f"Excel File: {excel_filename}")
        print(f"PDF Report: {pdf_filename}")
        print(f"Eligible Companies: {len(results)}")
        print("=" * 60)
        
    except ValueError as e:
        print(f"\nINPUT ERROR: Please enter valid numeric values - {e}")
    except KeyboardInterrupt:
        print("\n\nExiting...")
    except Exception as e:
        print(f"\nERROR: {e}")

if __name__ == "__main__":
    main()
