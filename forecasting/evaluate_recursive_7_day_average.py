
import pandas as pd
import numpy as np

from sklearn.metrics import mean_absolute_error, mean_squared_error

DATA_PATH = "forecasting/data/prepared_sales_data.csv"
OUTPUT_PATH = "forecasting/data/recursive_7_day_average_results.csv"

# Load historical sales data
df = pd.read_csv(DATA_PATH)

df["date"] = pd.to_datetime(df["date"])
df = df.sort_values("date").reset_index(drop=True)

# Backtesting configuration
TEST_SIZE = 30
STEP_SIZE = 30
N_WINDOWS = 5

all_results = []

for window in range(N_WINDOWS):

    test_end = len(df) - (window * STEP_SIZE)
    test_start = test_end - TEST_SIZE

    train_df = df.iloc[:test_start].copy()
    test_df = df.iloc[test_start:test_end].copy()

    if len(train_df) < 365:
        raise ValueError("Insufficient training history.")

    # Initialize history using training sales only
    sales_history = train_df["total_sales"].tolist()

    for _, row in test_df.iterrows():

        forecast_date = row["date"]

        # Calculate the average of the latest 7 values
        predicted_sales = np.mean(sales_history[-7:])

        predicted_sales = max(0, predicted_sales)

        # Save prediction and actual value
        all_results.append({
            "window": window + 1,
            "date": forecast_date,
            "actual_sales": row["total_sales"],
            "predicted_sales": predicted_sales
        })

        # Use prediction for the next day's forecast
        sales_history.append(predicted_sales)

    print(
        f"Window {window + 1}: "
        f"{len(train_df)} training records, "
        f"{len(test_df)} testing records"
    )

# Convert results to DataFrame
results = pd.DataFrame(all_results)

# Calculate evaluation metrics
actual = results["actual_sales"].to_numpy()
predicted = results["predicted_sales"].to_numpy()

mae = mean_absolute_error(actual, predicted)

rmse = np.sqrt(
    mean_squared_error(actual, predicted)
)

non_zero = actual != 0

mape = np.mean(
    np.abs((actual[non_zero] - predicted[non_zero]) / actual[non_zero])
) * 100

# Save results
results.to_csv(OUTPUT_PATH, index=False)

print("\n========== RECURSIVE 7-DAY MOVING AVERAGE ==========")

print(f"\nTotal predictions: {len(results)}")
print(f"MAE:  ₹{mae:,.2f}")
print(f"RMSE: ₹{rmse:,.2f}")
print(f"MAPE: {mape:.2f}%")

print("\nFirst 10 predictions:")
print(results.head(10).to_string(index=False))

print("\nResults saved to:", OUTPUT_PATH)
print("\nRecursive 7-Day Moving Average evaluation completed!")
