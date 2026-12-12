
import pandas as pd
import numpy as np

from sklearn.metrics import mean_absolute_error, mean_squared_error

FILE_PATH = "forecasting/data/prepared_sales_data.csv"
OUTPUT_PATH = "forecasting/data/seasonal_baseline_results.csv"

# Load prepared historical data
df = pd.read_csv(FILE_PATH)
df["date"] = pd.to_datetime(df["date"])

# Chronological train/test split
test_size = 30

train_df = df.iloc[:-test_size]
test_df = df.iloc[-test_size:]

# Keep historical sales from training data only
sales_history = train_df["total_sales"].tolist()

predictions = []

# Recursive seasonal forecasting
for _, row in test_df.iterrows():

    # Predict using the same weekday from 7 days earlier
    predicted_sales = sales_history[-7]

    predictions.append(predicted_sales)

    # Append prediction, not actual future sales
    sales_history.append(predicted_sales)

# Evaluate predictions
actual = test_df["total_sales"].to_numpy()
predicted = np.array(predictions)

mae = mean_absolute_error(actual, predicted)
rmse = np.sqrt(mean_squared_error(actual, predicted))
mape = np.mean(np.abs((actual - predicted) / actual)) * 100

# Save results
results = pd.DataFrame({
    "date": test_df["date"].values,
    "actual_sales": actual,
    "predicted_sales": predicted
})

results.to_csv(OUTPUT_PATH, index=False)

print("========== SEASONAL BASELINE RESULTS ==========")

print("\nTraining records:", len(train_df))
print("Testing records:", len(test_df))

print(f"\nMAE:  ₹{mae:,.2f}")
print(f"RMSE: ₹{rmse:,.2f}")
print(f"MAPE: {mape:.2f}%")

print("\nFirst 5 predictions:")
print(results.head().to_string(index=False))

print("\nSaved to:", OUTPUT_PATH)
print("\nSeasonal baseline evaluation completed!")
