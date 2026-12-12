
import pandas as pd
import joblib

DATA_PATH = "forecasting/data/prepared_sales_data.csv"
MODEL_PATH = "forecasting/best_sales_model.pkl"

# Load historical data and trained model
df = pd.read_csv(DATA_PATH)
df["date"] = pd.to_datetime(df["date"])

saved = joblib.load(MODEL_PATH)
model = saved["model"]
features = saved["features"]

# Get latest historical record
latest = df.iloc[-1]

# Calculate the next day's date
next_date = latest["date"] + pd.Timedelta(days=1)

# Build prediction features
prediction_input = pd.DataFrame([{
    "day_of_week": next_date.dayofweek,
    "month": next_date.month,
    "day_of_month": next_date.day,
    "is_weekend": int(next_date.dayofweek >= 5),
    "lag_1": latest["total_sales"],
    "lag_7": df.iloc[-7]["total_sales"],
    "lag_30": df.iloc[-30]["total_sales"],
    "rolling_mean_7": df["total_sales"].iloc[-7:].mean(),
    "rolling_mean_30": df["total_sales"].iloc[-30:].mean()
}])

# Predict next-day sales
prediction = model.predict(prediction_input[features])[0]

print("========== NEXT DAY SALES FORECAST ==========")
print("Latest historical date:", latest["date"].date())
print("Forecast date:", next_date.date())
print(f"Predicted sales: ₹{prediction:,.2f}")
print("\nForecast generated successfully!")
print("Note: This is a demonstration prediction using synthetic data.")
