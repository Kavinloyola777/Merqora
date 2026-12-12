
import { useState, useEffect } from 'react'
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts'

function OrdersChart({ token }) {
    const [ordersData, setOrdersData] = useState([])

    useEffect(() => {
        if (!token) return

        let ignore = false

        fetch('/api/dashboard/monthly-orders', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Monthly orders request failed: ${response.status}`)
                }
                return response.json()
            })
            .then(data => {
                if (!ignore) setOrdersData(data)
            })
            .catch(error => {
                if (!ignore) console.error('Orders chart:', error)
            })

        return () => {
            ignore = true
        }
    }, [token])

    return (
        <div>
            <h2>Monthly Orders</h2>

            {ordersData.length === 0 ? (
                <p>No monthly orders data available.</p>
            ) : (
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={ordersData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar
                            dataKey="orders"
                            fill="#2563eb"
                            radius={[6, 6, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            )}
        </div>
    )
}

export default OrdersChart
