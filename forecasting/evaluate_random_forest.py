
import pandas as pd
import numpy as np

from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error

DATA_PATH = "forecasting/data/prepared_sales_data.csv"
OUTPUT_PATH = "forecasting/data/random_forest_results.csv"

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

    model = RandomForestRegressor(
        n_estimators=200,
        max_depth=10,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )

    model.fit(train_df[features], train_df["total_sales"])

    sales_history = train_df["total_sales"].tolist()

    for _, row in test_df.iterrows():

        forecast_date = row["date"]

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

        all_results.append({
            "window": window + 1,
            "date": forecast_date,
            "actual_sales": row["total_sales"],
            "predicted_sales": predicted_sales
        })

        sales_history.append(predicted_sales)

    print(
        f"Window {window + 1}: "
        f"{len(train_df)} training records, "
        f"{len(test_df)} testing records"
    )

results = pd.DataFrame(all_results)

actual = results["actual_sales"].to_numpy()
predicted = results["predicted_sales"].to_numpy()

mae = mean_absolute_error(actual, predicted)
rmse = np.sqrt(mean_squared_error(actual, predicted))

non_zero = actual != 0

mape = np.mean(
    np.abs(
        (actual[non_zero] - predicted[non_zero])
        / actual[non_zero]
    )
) * 100

results.to_csv(OUTPUT_PATH, index=False)

print("\n========== RANDOM FOREST BACKTEST ==========")
print("\nTotal predictions:", len(results))
print(f"MAE:  ₹{mae:,.2f}")
print(f"RMSE: ₹{rmse:,.2f}")
print(f"MAPE: {mape:.2f}%")

print("\nFirst 10 predictions:")
print(results.head(10).to_string(index=False))

print("\nResults saved to:", OUTPUT_PATH)
print("\nRandom Forest evaluation completed!")
