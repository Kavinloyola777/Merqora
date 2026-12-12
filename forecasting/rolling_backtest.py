
import pandas as pd
import numpy as np

from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error

FILE_PATH = "forecasting/data/prepared_sales_data.csv"
OUTPUT_PATH = "forecasting/data/rolling_backtest_results.csv"

df = pd.read_csv(FILE_PATH)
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

    model = GradientBoostingRegressor(
        n_estimators=200,
        learning_rate=0.05,
        max_depth=3,
        random_state=42
    )

    model.fit(train_df[features], train_df["total_sales"])

    # Independent prediction histories
    model_history = train_df["total_sales"].tolist()
    seasonal_history = train_df["total_sales"].tolist()

    # Fixed baseline from training data only
    baseline_value = np.mean(model_history[-7:])

    for _, row in test_df.iterrows():

        forecast_date = row["date"]

        # Gradient Boosting features
        model_input = pd.DataFrame([{
            "day_of_week": forecast_date.day_of_week,
            "month": forecast_date.month,
            "day_of_month": forecast_date.day,
            "is_weekend": int(forecast_date.day_of_week >= 5),
            "lag_1": model_history[-1],
            "lag_7": model_history[-7],
            "lag_30": model_history[-30],
            "rolling_mean_7": np.mean(model_history[-7:]),
            "rolling_mean_30": np.mean(model_history[-30:])
        }])

        model_prediction = max(
            0,
            model.predict(model_input[features])[0]
        )

        # Independent seasonal prediction
        seasonal_prediction = seasonal_history[-7]

        # Save predictions
        all_results.append({
            "window": window + 1,
            "date": forecast_date,
            "actual_sales": row["total_sales"],
            "gradient_boosting": model_prediction,
            "seven_day_average": baseline_value,
            "seasonal_baseline": seasonal_prediction
        })

        # Update each history independently
        model_history.append(model_prediction)
        seasonal_history.append(seasonal_prediction)

    print(
        f"Window {window + 1}: "
        f"{len(train_df)} training records, "
        f"{len(test_df)} testing records"
    )

results = pd.DataFrame(all_results)

methods = {
    "Gradient Boosting": "gradient_boosting",
    "7-Day Average": "seven_day_average",
    "Seasonal Baseline": "seasonal_baseline"
}

print("\n========== CORRECTED ROLLING BACKTEST ==========")

for name, column in methods.items():

    actual = results["actual_sales"].to_numpy()
    predicted = results[column].to_numpy()

    mae = mean_absolute_error(actual, predicted)
    rmse = np.sqrt(mean_squared_error(actual, predicted))
    mape = np.mean(
        np.abs((actual - predicted) / actual)
    ) * 100

    print(f"\n{name}")
    print(f"MAE:  ₹{mae:,.2f}")
    print(f"RMSE: ₹{rmse:,.2f}")
    print(f"MAPE: {mape:.2f}%")

results.to_csv(OUTPUT_PATH, index=False)

print("\nTotal predictions:", len(results))
print("Saved to:", OUTPUT_PATH)
print("\nCorrected rolling backtesting completed!")
