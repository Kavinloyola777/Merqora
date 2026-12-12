
import pandas as pd
import numpy as np

from sklearn.metrics import mean_absolute_error, mean_squared_error

FILE_PATH = "forecasting/data/prepared_sales_data.csv"

df = pd.read_csv(FILE_PATH)

# Use the same chronological split as the backtest
test_size = 30

train_df = df.iloc[:-test_size]
test_df = df.iloc[-test_size:]

# Baseline uses only the last 7 training days
baseline_value = train_df["total_sales"].iloc[-7:].mean()

# Actual test sales
actual = test_df["total_sales"].to_numpy()

# Load Gradient Boosting backtest predictions
backtest = pd.read_csv(
    "forecasting/data/backtest_30_days_results.csv"
)

model_predictions = backtest["predicted_sales"].to_numpy()

# Repeat the last 7-day training average for all 30 days
baseline_predictions = np.full(
    len(actual),
    baseline_value
)

def calculate_metrics(actual, predicted):
    mae = mean_absolute_error(actual, predicted)
    rmse = np.sqrt(mean_squared_error(actual, predicted))
    mape = np.mean(
        np.abs((actual - predicted) / actual)
    ) * 100

    return mae, rmse, mape

model_metrics = calculate_metrics(actual, model_predictions)
baseline_metrics = calculate_metrics(actual, baseline_predictions)

print("========== CORRECTED 30-DAY COMPARISON ==========")

print("\nGradient Boosting:")
print(f"MAE:  ₹{model_metrics[0]:,.2f}")
print(f"RMSE: ₹{model_metrics[1]:,.2f}")
print(f"MAPE: {model_metrics[2]:.2f}%")

print("\nLast 7 Training Days Average:")
print(f"MAE:  ₹{baseline_metrics[0]:,.2f}")
print(f"RMSE: ₹{baseline_metrics[1]:,.2f}")
print(f"MAPE: {baseline_metrics[2]:.2f}%")

print("\nBaseline prediction: ₹{:,.2f}".format(
    baseline_value
))

print("\nBaseline uses training data only.")
