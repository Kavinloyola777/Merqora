
import pandas as pd
import numpy as np
import joblib

from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error

DATA_PATH = "forecasting/data/prepared_sales_data.csv"
OUTPUT_PATH = "forecasting/data/backtest_30_days_results.csv"

# Load prepared historical data
df = pd.read_csv(DATA_PATH)
df["date"] = pd.to_datetime(df["date"])
df = df.sort_values("date").reset_index(drop=True)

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

# Reserve the final 30 days for backtesting
test_size = 30
train_df = df.iloc[:-test_size].copy()
test_df = df.iloc[-test_size:].copy()

X_train = train_df[features]
y_train = train_df["total_sales"]

# Train model using historical training data only
model = GradientBoostingRegressor(
    n_estimators=200,
    learning_rate=0.05,
    max_depth=3,
    random_state=42
)

model.fit(X_train, y_train)

# Initialize history using training sales only
sales_history = train_df["total_sales"].tolist()

predictions = []

# Predict the next 30 days recursively
for _, actual_row in test_df.iterrows():

    forecast_date = actual_row["date"]

    prediction_input = pd.DataFrame([{
        "day_of_week": forecast_date.day_of_week,
        "month": forecast_date.month,
        "day_of_month": forecast_date.day,
        "is_weekend": int(forecast_date.day_of_week >= 5),
        "lag_1": sales_history[-1],
        "lag_7": sales_history[-7],
        "lag_30": sales_history[-30],
        "rolling_mean_7": np.mean(sales_history[-7:]),
        "rolling_mean_30": np.mean(sales_history[-30:])
    }])

    predicted_sales = model.predict(
        prediction_input[features]
    )[0]

    predicted_sales = max(0, predicted_sales)

    predictions.append(predicted_sales)

    # Use prediction, not actual future sales,
    # for the next day's recursive forecast
    sales_history.append(predicted_sales)

# Compare predictions with actual sales
results = pd.DataFrame({
    "date": test_df["date"].values,
    "actual_sales": test_df["total_sales"].values,
    "predicted_sales": predictions
})

# Calculate multi-day forecasting metrics
mae = mean_absolute_error(
    results["actual_sales"],
    results["predicted_sales"]
)

rmse = np.sqrt(mean_squared_error(
    results["actual_sales"],
    results["predicted_sales"]
))

mape = np.mean(
    np.abs(
        (results["actual_sales"] - results["predicted_sales"])
        / results["actual_sales"]
    )
) * 100

# Save backtest results
results.to_csv(OUTPUT_PATH, index=False)

print("========== 30-DAY RECURSIVE BACKTEST ==========")

print("\nTraining records:", len(train_df))
print("Testing records:", len(test_df))

print("\nForecast period:")
print(test_df["date"].min().date(), "to", test_df["date"].max().date())

print("\nBacktest Performance:")
print(f"MAE:  ₹{mae:,.2f}")
print(f"RMSE: ₹{rmse:,.2f}")
print(f"MAPE: {mape:.2f}%")

print("\nFirst 5 predictions:")
print(results.head().to_string(index=False))

print("\nResults saved to:", OUTPUT_PATH)
print("\n30-day recursive backtesting completed!")
