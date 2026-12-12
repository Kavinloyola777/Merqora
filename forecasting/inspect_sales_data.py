
import pandas as pd

FILE_PATH = "forecasting/data/synthetic_daily_sales.csv"

# Load dataset
df = pd.read_csv(FILE_PATH)

# Convert date column to datetime
df["date"] = pd.to_datetime(df["date"])

# Sort records chronologically
df = df.sort_values("date").reset_index(drop=True)

# Verify daily frequency
date_difference = df["date"].diff().dropna()

print("\n========== TIME SERIES VALIDATION ==========")

print("\nData types:")
print(df.dtypes)

print("\nDate range:")
print(df["date"].min(), "to", df["date"].max())

print("\nTotal records:")
print(len(df))

print("\nMissing dates:")
expected_dates = pd.date_range(
    start=df["date"].min(),
    end=df["date"].max(),
    freq="D"
)

missing_dates = expected_dates.difference(df["date"])

print(len(missing_dates))

print("\nDuplicate dates:")
print(df["date"].duplicated().sum())

print("\nDaily sales summary:")
print(df["total_sales"].describe())

print("\nFirst 5 prepared records:")
print(df.head())

print("\nTime-series data preparation completed.")

