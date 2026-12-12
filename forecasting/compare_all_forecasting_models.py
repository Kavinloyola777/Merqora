import pandas as pd
import numpy as np

from sklearn.metrics import mean_absolute_error, mean_squared_error

ROLLING_PATH = "forecasting/data/rolling_backtest_results.csv"
RECURSIVE_PATH = "forecasting/data/recursive_7_day_average_results.csv"

rolling = pd.read_csv(ROLLING_PATH)
recursive = pd.read_csv(RECURSIVE_PATH)

# Match predictions using identical windows and dates
results = rolling.merge(
    recursive[
        ["window", "date", "actual_sales", "predicted_sales"]
    ],
    on=["window", "date"],
    suffixes=("", "_recursive"),
    validate="one_to_one"
)

# Verify actual values match
if not np.allclose(
    results["actual_sales"],
    results["actual_sales_recursive"]
):
    raise ValueError("Actual sales do not match between evaluation files.")

if len(results) != 150:
    raise ValueError(f"Expected 150 matched predictions, got {len(results)}")

actual = results["actual_sales"].to_numpy()

methods = {
    "Gradient Boosting": "gradient_boosting",
    "Fixed 7-Day Average": "seven_day_average",
    "Seasonal Baseline": "seasonal_baseline",
    "Recursive 7-Day Average": "predicted_sales"
}

print("========== MERQORA FORECASTING MODEL LEADERBOARD ==========")
print("Matched predictions:", len(results))

for name, column in methods.items():

    predicted = results[column].to_numpy()

    mae = mean_absolute_error(actual, predicted)
    rmse = np.sqrt(mean_squared_error(actual, predicted))

    non_zero = actual != 0
    mape = np.mean(
        np.abs((actual[non_zero] - predicted[non_zero]) / actual[non_zero])
    ) * 100

    print(f"\n{name}")
    print(f"MAE:  ₹{mae:,.2f}")
    print(f"RMSE: ₹{rmse:,.2f}")
    print(f"MAPE: {mape:.2f}%")

print("\nComparison completed successfully!")