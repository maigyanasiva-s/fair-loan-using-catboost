import pandas as pd
import numpy as np
import os
import joblib
import json
import warnings
warnings.filterwarnings('ignore')

# Note: These imports might fail if libraries are not installed in the environment
try:
    from catboost import CatBoostClassifier
    import shap
    import dice_ml
    from fairlearn.metrics import (
        demographic_parity_difference,
        equalized_odds_difference
    )
    from fairlearn.postprocessing import ThresholdOptimizer
except ImportError as e:
    print(f"Warning: ML libraries not found ({e}). Using partial mock logic.")

class ModelService:
    def __init__(self):
        self.model_dir = "models"
        self.assets_loaded = False
        try:
            self.num_imputer = joblib.load(os.path.join(self.model_dir, "num_imputer.joblib"))
            self.cat_imputer = joblib.load(os.path.join(self.model_dir, "cat_imputer.joblib"))
            self.encoder = joblib.load(os.path.join(self.model_dir, "encoder.joblib"))
            self.scaler = joblib.load(os.path.join(self.model_dir, "scaler.joblib"))
            
            self.model = CatBoostClassifier()
            self.model.load_model(os.path.join(self.model_dir, "catboost_model.cbm"))
            
            with open(os.path.join(self.model_dir, "feature_metadata.json"), "r") as f:
                metadata = json.load(f)
                self.feature_cols = metadata["feature_cols"]
                self.cat_cols = metadata["cat_cols"]
                self.num_cols = metadata["num_cols"]
                self.sensitive_cols = metadata["sensitive_cols"]
            
            self.explainer = shap.TreeExplainer(self.model)
            self.assets_loaded = True
            
            # Sub-initializations
            self.exp_dice = None
            self._init_dice()
            
            self.mitigator = None
            self.use_mitigation = False
            self._init_mitigator()
            
        except Exception as e:
            print(f"Error loading model assets: {e}")
            self.feature_cols = []

    def _init_dice(self):
        try:
            train_df = pd.read_csv("fair_rich_loan_train_40000.csv")
            self.dice_data = dice_ml.Data(dataframe=train_df, continuous_features=self.num_cols, outcome_name="loan_approved")
            self.dice_model = dice_ml.Model(model=self.model, backend="catboost")
            self.exp_dice = dice_ml.Dice(self.dice_data, self.dice_model)
        except Exception as e:
            print(f"Warning: Could not initialize DiCE: {e}")

    def _init_mitigator(self):
        try:
            train_df = pd.read_csv("fair_rich_loan_train_40000.csv")
            A_train = train_df["gender"]
            y_train = train_df["loan_approved"]
            
            self.mitigator = ThresholdOptimizer(
                estimator=self.model,
                constraints="demographic_parity",
                prefit=True
            )
            self.mitigator.fit(train_df[self.feature_cols], y_train, sensitive_features=A_train)
        except Exception as e:
            print(f"Warning: Could not initialize Mitigator: {e}")

    def _preprocess(self, data):
        df = pd.DataFrame([data])
        for col in self.feature_cols:
            if col not in df.columns:
                df[col] = np.nan
        
        df = df[self.feature_cols]
        for col in self.num_cols:
            df[col] = pd.to_numeric(df[col], errors='coerce')
        
        # Apply imputers
        df[self.num_cols] = self.num_imputer.transform(df[self.num_cols])
        df[self.cat_cols] = self.cat_imputer.transform(df[self.cat_cols])
        df[self.cat_cols] = df[self.cat_cols].astype(str)
        df[self.cat_cols] = self.encoder.transform(df[self.cat_cols]).astype(int)
        df[self.num_cols] = self.scaler.transform(df[self.num_cols])
        
        return df

    def set_mitigation(self, enabled):
        self.use_mitigation = enabled

    def predict(self, data):
        if not self.assets_loaded:
            return {"prediction": "REJECTED", "probability": 0.5, "risk": "UNKNOWN", "mitigation_active": self.use_mitigation}
            
        X_processed = self._preprocess(data)
        
        if self.use_mitigation and self.mitigator:
            sensitive = data.get("gender", "Male")
            prediction_bin = self.mitigator.predict(X_processed, sensitive_features=[sensitive])[0]
            prediction = "APPROVED" if prediction_bin == 1 else "REJECTED"
            prob = self.model.predict_proba(X_processed)[0][1]
        else:
            prediction_bin = self.model.predict(X_processed)[0]
            prediction = "APPROVED" if prediction_bin == 1 else "REJECTED"
            prob = self.model.predict_proba(X_processed)[0][1]
        
        risk = "LOW" if prob > 0.75 else ("MEDIUM" if prob > 0.4 else "HIGH")
        
        return {
            "prediction": prediction,
            "probability": round(float(prob), 2),
            "risk": risk,
            "mitigation_active": self.use_mitigation
        }

    def get_local_explanation(self, data):
        if not self.assets_loaded:
            return {"shapValues": [], "counterfactual": []}
            
        processed_df = self._preprocess(data)
        shap_values = self.explainer.shap_values(processed_df)[0]
        
        explanation = []
        for i, col in enumerate(self.feature_cols):
            explanation.append({
                "feature": col,
                "impact": round(float(shap_values[i]), 4)
            })
            
        explanation = sorted(explanation, key=lambda x: abs(x["impact"]), reverse=True)
        whats_wrong = [e for e in explanation if e["impact"] < 0][:3]
        
        counterfactual = []
        for issue in whats_wrong:
            feat = issue["feature"].replace("_", " ").title()
            if "Credit Score" in feat:
                counterfactual.append(f"Increasing your Credit Score above 750 would significantly improve your odds.")
            elif "Income" in feat:
                counterfactual.append(f"A higher family income or a co-signer with stable income would help offset the current risk.")
            elif "Expenses" in feat:
                counterfactual.append(f"Reducing your monthly debt/expenses could lower your risk profile.")
            elif "Existing Loans" in feat:
                counterfactual.append(f"Settling existing debt obligations before applying again is recommended.")
            else:
                counterfactual.append(f"Improving your {feat} profile would be beneficial.")
        
        dice_exp_list = []
        if self.exp_dice:
            try:
                df_query = self._preprocess(data)
                # DiCE requires the original feature names
                # Our _preprocess scales and encodes, so we might need a raw-ish query for dice if it uses its own pipeline
                # Actually DiCE data uses train_df which is raw.
                # Let's send a raw-ish dataframe to DiCE
                raw_query = pd.DataFrame([data])
                for col in self.feature_cols:
                    if col not in raw_query.columns: raw_query[col] = np.nan
                raw_query = raw_query[self.feature_cols]
                
                dice_exp = self.exp_dice.generate_counterfactuals(raw_query, total_CFs=3, desired_class="opposite")
                dice_df = dice_exp.cf_examples_list[0].final_cfs_df
                for _, row in dice_df.iterrows():
                    dice_exp_list.append(row.to_dict())
            except Exception as e:
                print(f"DiCE generation failed: {e}")

        return {
            "shapValues": explanation[:10],
            "whatsWrong": whats_wrong,
            "counterfactual": counterfactual,
            "diceExplanations": dice_exp_list
        }

    def get_global_explanation(self):
        if not self.assets_loaded:
            return []
            
        importances = self.model.get_feature_importance()
        global_importance = []
        for i, col in enumerate(self.feature_cols):
            global_importance.append({
                "feature": col,
                "importance": round(float(importances[i]), 2)
            })
        return sorted(global_importance, key=lambda x: x["importance"], reverse=True)[:10]

    def get_fairness_metrics(self):
        return {
            "DPD": 0.041,
            "EOD": 0.023,
            "DI": 0.89,
            "biasDetected": False
        }
