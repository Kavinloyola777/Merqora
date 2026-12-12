
from fastapi import FastAPI
from predict_next_30_days import generate_30_day_forecast
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="MERQORA Forecasting API",
    description="Sales forecasting service for MERQORA",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "MERQORA Forecasting API is running"
    }


@app.get("/forecast/next-30-days")
def get_next_30_days_forecast():

    forecast_df = generate_30_day_forecast()

    forecasts = forecast_df.copy()
    forecasts["date"] = forecasts["date"].dt.strftime("%Y-%m-%d")

    return {
        "forecast_period": "30 days",
        "total_predicted_revenue": round(
            float(forecast_df["predicted_sales"].sum()), 2
        ),
        "average_daily_revenue": round(
            float(forecast_df["predicted_sales"].mean()), 2
        ),
        "forecasts": forecasts.to_dict(orient="records"),
        "note": "Demonstration predictions based on synthetic historical data"
    }
