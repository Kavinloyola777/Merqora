
import pandas as pd

# Load existing evaluation results
rolling = pd.read_csv(
    "forecasting/data/rolling_backtest_results.csv"
)

backtest = pd.read_csv(
    "forecasting/data/backtest_30_days_results.csv"
)

comparison = pd.read_csv(
    "forecasting/data/model_comparison.csv"
)

def calculate_metrics(actual, predicted):
    mae = (actual - predicted).abs().mean()
    rmse = ((actual - predicted) ** 2).mean() ** 0.5
    mape = ((actual - predicted).abs() / actual).mean() * 100

    return {
        "MAE": round(mae, 2),
        "RMSE": round(rmse, 2),
        "MAPE": round(mape, 2)
    }

# Rolling backtest metrics
rolling_results = []

methods = {
    "Gradient Boosting": "gradient_boosting",
    "7-Day Average": "seven_day_average",
    "Seasonal Baseline": "seasonal_baseline"
}

for name, column in methods.items():
    metrics = calculate_metrics(
        rolling["actual_sales"],
        rolling[column]
    )

    rolling_results.append({
        "Model": name,
        **metrics
    })

rolling_report = pd.DataFrame(rolling_results)

# One-day holdout comparison
one_day_report = comparison.copy()

# Single 30-day recursive backtest
actual = backtest["actual_sales"]
predicted = backtest["predicted_sales"]

recursive_metrics = calculate_metrics(actual, predicted)

recursive_report = pd.DataFrame([{
    "Model": "Gradient Boosting",
    **recursive_metrics
}])

# Save consolidated report
output_path = "forecasting/data/model_evaluation_report.xlsx"

with pd.ExcelWriter(output_path) as writer:
    one_day_report.to_excel(
        writer,
        sheet_name="One-Day Comparison",
        index=False
    )

    recursive_report.to_excel(
        writer,
        sheet_name="30-Day Backtest",
        index=False
    )

    rolling_report.to_excel(
        writer,
        sheet_name="Rolling Backtest",
        index=False
    )

print("========== MODEL EVALUATION REPORT ==========")

print("\nOne-Day Comparison:")
print(one_day_report.to_string(index=False))

print("\n30-Day Recursive Backtest:")
print(recursive_report.to_string(index=False))

print("\nCorrected Rolling Backtest:")
print(rolling_report.to_string(index=False))

print("\nExcel report saved successfully!")
print(output_path)
