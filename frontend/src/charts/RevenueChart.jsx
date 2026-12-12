
import { useState, useEffect } from 'react'
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts'

function RevenueChart({ token }) {
    const [revenueData, setRevenueData] = useState([])

    useEffect(() => {
        if (!token) return

        let ignore = false

        fetch('/api/dashboard/monthly-revenue', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Monthly revenue request failed: ${response.status}`)
                }
                return response.json()
            })
            .then(data => {
                if (!ignore) setRevenueData(data)
            })
            .catch(error => {
                if (!ignore) console.error('Revenue chart:', error)
            })

        return () => {
            ignore = true
        }
    }, [token])

    return (
        <div>
            <h2>Monthly Revenue</h2>

            {revenueData.length === 0 ? (
                <p>No monthly revenue data available.</p>
            ) : (
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis tickFormatter={value => `₹${value / 1000}K`} />
                        <Tooltip
                            formatter={value =>
                                `₹${Number(value).toLocaleString('en-IN')}`
                            }
                        />
                        <Line
                            type="monotone"
                            dataKey="revenue"
                            stroke="#2563eb"
                            strokeWidth={3}
                            dot={{ r: 4 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            )}
        </div>
    )
}

export default RevenueChart
