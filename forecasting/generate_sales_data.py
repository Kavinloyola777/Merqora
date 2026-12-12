
import csv
import math
import random
from datetime import date, timedelta

random.seed(42)

START_DATE = date(2024, 11, 26)
DAYS = 730

OUTPUT_FILE = "forecasting/data/synthetic_daily_sales.csv"

with open(OUTPUT_FILE, "w", newline="") as file:
    writer = csv.writer(file)

    writer.writerow([
        "date",
        "total_sales",
        "orders_count",
        "units_sold"
    ])

    for day in range(DAYS):
        current_date = START_DATE + timedelta(days=day)

        # Gradual business growth
        growth = 1 + (day / DAYS) * 0.30

        # Weekly demand variation
        weekday_factor = 1.15 if current_date.weekday() >= 5 else 1.0

        # Seasonal demand variation
        seasonal_factor = (
            1
            + 0.18 * math.sin(2 * math.pi * day / 365)
        )

        # Occasional promotional spikes
        promotion_factor = (
            random.uniform(1.3, 1.8)
            if random.random() < 0.035
            else 1.0
        )

        # Daily order count
        base_orders = random.randint(12, 28)

        orders = max(
            1,
            int(
                base_orders
                * growth
                * weekday_factor
                * seasonal_factor
                * promotion_factor
            )
        )

        # Average order value
        average_order_value = random.uniform(2500, 6500)

        revenue = orders * average_order_value

        # Daily units sold
        units = orders + random.randint(5, 25)

        writer.writerow([
            current_date.isoformat(),
            round(revenue, 2),
            orders,
            units
        ])

print(f"Dataset generated: {OUTPUT_FILE}")
print(f"Total records: {DAYS}")
