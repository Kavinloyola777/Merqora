
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts'

function DatasetCharts({ datasetProfile }) {

    const categoryData = Object.entries(
        datasetProfile.revenueByCategory || {}
    ).map(([category, revenue]) => ({
        name: category,
        revenue: Number(revenue)
    }))

    const regionData = Object.entries(
        datasetProfile.revenueByRegion || {}
    ).map(([region, revenue]) => ({
        name: region,
        revenue: Number(revenue)
    }))

    const productData = Object.entries(
        datasetProfile.topProducts || {}
    ).map(([product, revenue]) => ({
        name: product,
        revenue: Number(revenue)
    }))

    return (
        <div>
            <h3>Revenue by Category</h3>

            {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={categoryData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip formatter={value =>
                            `₹${Number(value).toLocaleString('en-IN')}`
                        } />
                        <Bar dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            ) : <p>No category revenue available.</p>}

            <h3>Revenue by Region</h3>

            {regionData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={regionData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip formatter={value =>
                            `₹${Number(value).toLocaleString('en-IN')}`
                        } />
                        <Bar dataKey="revenue" fill="#16a34a" radius={[6, 6, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            ) : <p>No regional revenue available.</p>}

            <h3>Top Performing Products</h3>

            {productData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={productData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip formatter={value =>
                            `₹${Number(value).toLocaleString('en-IN')}`
                        } />
                        <Bar dataKey="revenue" fill="#9333ea" radius={[6, 6, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            ) : <p>No product revenue available.</p>}
        </div>
    )
}

export default DatasetCharts
