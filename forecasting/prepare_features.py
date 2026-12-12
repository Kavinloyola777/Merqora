
import pandas as pd

FILE_PATH = "forecasting/data/synthetic_daily_sales.csv"
OUTPUT_PATH = "forecasting/data/prepared_sales_data.csv"

# Load historical sales data
df = pd.read_csv(FILE_PATH)

# Convert date and sort chronologically
df["date"] = pd.to_datetime(df["date"])
df = df.sort_values("date").reset_index(drop=True)

# Calendar features
df["day_of_week"] = df["date"].dt.dayofweek
df["month"] = df["date"].dt.month
df["day_of_month"] = df["date"].dt.day
df["is_weekend"] = (df["day_of_week"] >= 5).astype(int)

# Historical sales features
df["lag_1"] = df["total_sales"].shift(1)
df["lag_7"] = df["total_sales"].shift(7)
df["lag_30"] = df["total_sales"].shift(30)

# Rolling averages using only previous days
df["rolling_mean_7"] = (
    df["total_sales"].shift(1).rolling(window=7).mean()
)

df["rolling_mean_30"] = (
    df["total_sales"].shift(1).rolling(window=30).mean()
)

# Remove rows without sufficient historical data
df = df.dropna().reset_index(drop=True)

# Save prepared dataset
df.to_csv(OUTPUT_PATH, index=False)

print("Feature engineering completed successfully!")
print("\nPrepared dataset shape:", df.shape)
print("\nColumns:")
print(df.columns.tolist())

print("\nFirst 5 prepared records:")
print(df.head())

print("\nSaved to:", OUTPUT_PATH)
