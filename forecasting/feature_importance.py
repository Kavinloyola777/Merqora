
import pandas as pd
import joblib

MODEL_PATH = "forecasting/sales_forecasting_model.pkl"

# Load trained model
saved = joblib.load(MODEL_PATH)

model = saved["model"]
features = saved["features"]

# Extract feature importance
importance = pd.DataFrame({
    "feature": features,
    "importance": model.feature_importances_
})

importance = importance.sort_values(
    by="importance",
    ascending=False
)

print("========== FEATURE IMPORTANCE ==========")
print(importance.to_string(index=False))
