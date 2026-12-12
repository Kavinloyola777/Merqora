
import pandas as pd
import joblib

from sklearn.ensemble import GradientBoostingRegressor

FILE_PATH = "forecasting/data/prepared_sales_data.csv"
MODEL_PATH = "forecasting/best_sales_model.pkl"

df = pd.read_csv(FILE_PATH)

features = [
    "day_of_week",
    "month",
    "day_of_month",
    "is_weekend",
    "lag_1",
    "lag_7",
    "lag_30",
    "rolling_mean_7",
    "rolling_mean_30"
]

X = df[features]
y = df["total_sales"]

model = GradientBoostingRegressor(
    n_estimators=200,
    learning_rate=0.05,
    max_depth=3,
    random_state=42
)

# Train on all available prepared records
model.fit(X, y)

joblib.dump(
    {"model": model, "features": features},
    MODEL_PATH
)

print("Best model saved successfully!")
print("Model: Gradient Boosting")
print("Training records:", len(X))
print("Saved to:", MODEL_PATH)
