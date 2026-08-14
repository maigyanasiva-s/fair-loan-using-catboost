import pandas as pd
import numpy as np
import joblib
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OrdinalEncoder, StandardScaler
from catboost import CatBoostClassifier
import os

# Define paths
train_path = "fair_rich_loan_train_40000.csv"
model_dir = "models"
os.makedirs(model_dir, exist_ok=True)

print("Loading data...")
train_df = pd.read_csv(train_path)

TARGET = "loan_approved"
sensitive_cols = ["gender", "caste", "region"]
maybe_leakage = ["approval_probability", "course_employability"]
leakage_cols = [c for c in maybe_leakage if c in train_df.columns]

feature_cols = [
    c for c in train_df.columns
    if c not in [TARGET] + sensitive_cols + leakage_cols
]

X_train = train_df[feature_cols].copy()
y_train = train_df[TARGET].copy()

cat_cols = X_train.select_dtypes(include=["object"]).columns.tolist()
num_cols = [c for c in X_train.columns if c not in cat_cols]

print("Fitting preprocessors...")
num_imputer = SimpleImputer(strategy="median")
cat_imputer = SimpleImputer(strategy="most_frequent")

X_train[num_cols] = num_imputer.fit_transform(X_train[num_cols])
X_train[cat_cols] = cat_imputer.fit_transform(X_train[cat_cols])

encoder = OrdinalEncoder(handle_unknown="use_encoded_value", unknown_value=-1)
X_train[cat_cols] = encoder.fit_transform(X_train[cat_cols]).astype(int)

scaler = StandardScaler()
X_train[num_cols] = scaler.fit_transform(X_train[num_cols])

print("Training CatBoost model...")
model = CatBoostClassifier(
    iterations=500,
    learning_rate=0.05,
    depth=6,
    verbose=100
)
model.fit(X_train, y_train)

print("Saving assets...")
joblib.dump(num_imputer, os.path.join(model_dir, "num_imputer.joblib"))
joblib.dump(cat_imputer, os.path.join(model_dir, "cat_imputer.joblib"))
joblib.dump(encoder, os.path.join(model_dir, "encoder.joblib"))
joblib.dump(scaler, os.path.join(model_dir, "scaler.joblib"))
model.save_model(os.path.join(model_dir, "catboost_model.cbm"))

with open(os.path.join(model_dir, "feature_metadata.json"), "w") as f:
    import json
    json.dump({
        "feature_cols": feature_cols,
        "cat_cols": cat_cols,
        "num_cols": num_cols,
        "sensitive_cols": sensitive_cols
    }, f)

print("All assets saved successfully in 'models/' directory.")
