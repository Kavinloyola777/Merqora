
import pandas as pd
import numpy as np
import joblib

from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error

FILE_PATH = "forecasting/data/prepared_sales_data.csv"
MODEL_PATH = "forecasting/sales_forecasting_model.pkl"

# Load prepared dataset
df = pd.read_csv(FILE_PATH)
df["date"] = pd.to_datetime(df["date"])

# Features used for prediction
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

# Chronological 80/20 split
split_index = int(len(df) * 0.8)

X_train = X.iloc[:split_index]
X_test = X.iloc[split_index:]

y_train = y.iloc[:split_index]
y_test = y.iloc[split_index:]

# Initialize and train model
model = RandomForestRegressor(
    n_estimators=200,
    max_depth=12,
    random_state=42,
    n_jobs=-1
)

model.fit(X_train, y_train)

# Evaluate model
predictions = model.predict(X_test)

mae = mean_absolute_error(y_test, predictions)
rmse = np.sqrt(mean_squared_error(y_test, predictions))

# Avoid division by zero in MAPE
mape = np.mean(
    np.abs((y_test - predictions) / y_test)
) * 100

print("========== SALES FORECASTING MODEL ==========")

print("\nTraining records:", len(X_train))
print("Testing records:", len(X_test))

print("\nModel Performance:")
print(f"MAE:  ₹{mae:,.2f}")
print(f"RMSE: ₹{rmse:,.2f}")
print(f"MAPE: {mape:.2f}%")

# Save trained model and feature order
joblib.dump(
    {"model": model, "features": features},
    MODEL_PATH
)

print("\nModel saved successfully:", MODEL_PATH)
