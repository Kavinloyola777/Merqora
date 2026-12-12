
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts'

function ForecastChart({ forecastData }) {

    return (
        <div>
            <h2>30-Day Sales Forecast</h2>

            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={forecastData}>
                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis
                        dataKey="date"
                        tick={{ fontSize: 11 }}
                    />

                    <YAxis
                        tickFormatter={(value) =>
                            `₹${Math.round(value / 1000)}K`
                        }
                    />

                    <Tooltip
                        formatter={(value) =>
                            `₹${Number(value).toLocaleString('en-IN')}`
                        }
                    />

                    <Line
                        type="monotone"
                        dataKey="predicted_sales"
                        stroke="#2563eb"
                        strokeWidth={3}
                        dot={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    )
}

export default ForecastChart
