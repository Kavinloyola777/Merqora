
import pandas as pd
import joblib
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

DATA_PATH = BASE_DIR / "data" / "prepared_sales_data.csv"
MODEL_PATH = BASE_DIR / "best_sales_model.pkl"
OUTPUT_PATH = BASE_DIR / "data" / "next_30_days_forecast.csv"

FEATURES = [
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


def generate_30_day_forecast(strategy="recursive_7_day_average"):

    # Load and sort historical sales data
    df = pd.read_csv(DATA_PATH)
    df["date"] = pd.to_datetime(df["date"])
    df = df.sort_values("date").reset_index(drop=True)

    if len(df) < 30:
        raise ValueError("At least 30 historical records are required.")

    # Initialize historical sales
    sales_history = df["total_sales"].tolist()

    # Load ML model only when required
    model = None
    features = FEATURES

    if strategy == "gradient_boosting":
        saved = joblib.load(MODEL_PATH)
        model = saved["model"]
        features = saved["features"]

    elif strategy != "recursive_7_day_average":
        raise ValueError(f"Unsupported forecasting strategy: {strategy}")

    last_date = df["date"].iloc[-1]

    forecasts = []

    # Generate recursive 30-day forecast
    for day in range(1, 31):

        forecast_date = last_date + pd.Timedelta(days=day)

        if strategy == "recursive_7_day_average":

            predicted_sales = sum(
                sales_history[-7:]
            ) / 7

        else:

            prediction_input = pd.DataFrame([{
                "day_of_week": forecast_date.day_of_week,
                "month": forecast_date.month,
                "day_of_month": forecast_date.day,
                "is_weekend": int(forecast_date.day_of_week >= 5),
                "lag_1": sales_history[-1],
                "lag_7": sales_history[-7],
                "lag_30": sales_history[-30],
                "rolling_mean_7": sum(sales_history[-7:]) / 7,
                "rolling_mean_30": sum(sales_history[-30:]) / 30
            }])

            predicted_sales = model.predict(
                prediction_input[features]
            )[0]

        predicted_sales = max(0, float(predicted_sales))

        # Add prediction to history for the next day
        sales_history.append(predicted_sales)

        forecasts.append({
            "date": forecast_date,
            "predicted_sales": round(predicted_sales, 2)
        })

    forecast_df = pd.DataFrame(forecasts)

    forecast_df.to_csv(OUTPUT_PATH, index=False)

    return forecast_df


if __name__ == "__main__":

    forecast_df = generate_30_day_forecast()

    print("========== MERQORA 30-DAY SALES FORECAST ==========")

    print("\nForecasting strategy: Recursive 7-Day Average")
    print(forecast_df.to_string(index=False))

    print("\nTotal predicted revenue: ₹{:,.2f}".format(
        forecast_df["predicted_sales"].sum()
    ))

    print("\nAverage daily predicted revenue: ₹{:,.2f}".format(
        forecast_df["predicted_sales"].mean()
    ))

    print("\nForecast records:", len(forecast_df))
    print("Saved to:", OUTPUT_PATH)
    print("\n30-day forecasting completed successfully!")
    print("Note: Demonstration predictions based on synthetic historical data.")
