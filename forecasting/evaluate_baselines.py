
import pandas as pd
import numpy as np
import joblib

from sklearn.metrics import mean_absolute_error, mean_squared_error

FILE_PATH = "forecasting/data/prepared_sales_data.csv"
MODEL_PATH = "forecasting/sales_forecasting_model.pkl"

df = pd.read_csv(FILE_PATH)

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

split_index = int(len(df) * 0.8)
test = df.iloc[split_index:]

X_test = test[features]
y_test = test["total_sales"]

saved = joblib.load(MODEL_PATH)
model = saved["model"]

predictions = model.predict(X_test)

baselines = {
    "Previous Day": test["lag_1"].to_numpy(),
    "Previous 7 Days": test["lag_7"].to_numpy(),
    "Random Forest": predictions
}

print("========== MODEL COMPARISON ==========")

for name, predicted in baselines.items():
    mae = mean_absolute_error(y_test, predicted)
    rmse = np.sqrt(mean_squared_error(y_test, predicted))
    mape = np.mean(np.abs((y_test.to_numpy() - predicted) / y_test.to_numpy())) * 100

    print(f"\n{name}")
    print(f"MAE:  ₹{mae:,.2f}")
    print(f"RMSE: ₹{rmse:,.2f}")
    print(f"MAPE: {mape:.2f}%")
