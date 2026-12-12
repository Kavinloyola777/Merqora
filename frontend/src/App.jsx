import { useState, useEffect } from 'react'
import Welcome from './components/Welcome'
import InfoCard from './components/InfoCard'
import RevenueChart from './charts/RevenueChart'
import OrdersChart from './charts/OrdersChart'
import DatasetCharts from './charts/DatasetCharts'
import ForecastChart from './charts/ForecastCharts'
import Sidebar from './components/Sidebar'
import AiAssistant from './components/AiAssistant'
import Auth from './components/Auth'
import './App.css'

function App() {

    const [activeSection, setActiveSection] = useState('dashboard')
    const [authData, setAuthData] = useState(() => {
        const savedAuth = localStorage.getItem('merqoraAuth')
        return savedAuth ? JSON.parse(savedAuth) : null
    })

    function handleLogin(data) {
        localStorage.setItem('merqoraAuth', JSON.stringify(data))
        setAuthData(data)
    }

    function handleLogout() {
        localStorage.removeItem('merqoraAuth')
        setAuthData(null)
    }

    async function apiFetch(url, options = {}) {
        return fetch(url, {
            ...options,
            headers: {
                ...options.headers,
                Authorization: `Bearer ${authData.token}`
            }
        })
    }

    function handleSectionChange(sectionId) {
        setActiveSection(sectionId)

        document.getElementById(sectionId)?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        })
    }
    const [dashboardData, setDashboardData] = useState({
        totalRevenue: 0,
        totalOrders: 0,
        defectRate: 0
    })

    const [orderForm, setOrderForm] = useState({
        productName: '',
        quantity: '',
        totalAmount: ''
    })

    const [orders, setOrders] = useState([])
    const [editingOrderId, setEditingOrderId] = useState(null)

    const [editForm, setEditForm] = useState({
        productName: '',
        quantity: '',
        totalAmount: ''
    })

    const [datasets, setDatasets] = useState([])
    const [showDatasets, setShowDatasets] = useState(false)
    const [analyticsTab, setAnalyticsTab] = useState('overview')
    const [showForecastDetails, setShowForecastDetails] = useState(false)

    // Dataset upload states
    const [selectedFile, setSelectedFile] = useState(null)
    const [uploading, setUploading] = useState(false)
    const [uploadMessage, setUploadMessage] = useState('')
    const [uploadError, setUploadError] = useState(false)

    // Dataset analytics states
    const [selectedDatasetId, setSelectedDatasetId] = useState('')
    const [datasetProfile, setDatasetProfile] = useState(null)
    const [profileLoading, setProfileLoading] = useState(false)
    const [profileError, setProfileError] = useState('')
    const [forecastData, setForecastData] = useState(null)
    const [forecastLoading, setForecastLoading] = useState(false)
    const [forecastError, setForecastError] = useState('')

    // Fetch dashboard summary
    async function fetchDashboardData() {
        try {
            const response = await apiFetch(
                '/api/dashboard/summary'
            )

            if (!response.ok) {
                throw new Error('Failed to fetch dashboard data')
            }

            setDashboardData(await response.json())

        } catch (error) {
            console.error('Error fetching dashboard data:', error)
        }
    }

    // Fetch orders
    async function fetchOrders() {
        try {
            const response = await apiFetch(
                '/api/orders'
            )

            if (!response.ok) {
                throw new Error('Failed to fetch orders')
            }

            setOrders(await response.json())

        } catch (error) {
            console.error('Error fetching orders:', error)
        }
    }

    // Initial data loading
    useEffect(() => {
        if (!authData?.token) return

        let ignore = false

        async function loadInitialData() {
            try {
                const responses = await Promise.all([
                    apiFetch('/api/dashboard/summary'),
                    apiFetch('/api/orders'),
                    apiFetch('/api/datasets')
                ])

                const [dashboardResponse, ordersResponse, datasetsResponse] = responses

                if (!dashboardResponse.ok) {
                    throw new Error('Failed to fetch dashboard data')
                }
                if (!ordersResponse.ok) {
                    throw new Error('Failed to fetch orders')
                }
                if (!datasetsResponse.ok) {
                    throw new Error('Failed to fetch datasets')
                }

                const [dashboard, ordersData, datasetsData] =
                    await Promise.all(responses.map(response => response.json()))

                if (ignore) return

                setDashboardData(dashboard)
                setOrders(ordersData)
                setDatasets(datasetsData)

                if (datasetsData.length > 0) {
                    setProfileLoading(true)
                    setSelectedDatasetId(String(datasetsData[0].id))
                }
            } catch (error) {
                if (!ignore) {
                    console.error('Error loading initial data:', error)
                }
            }
        }

        loadInitialData()

        return () => {
            ignore = true
        }
    }, [authData?.token])


    // Fetch analytics for selected dataset
    useEffect(() => {
        if (!authData?.token || !selectedDatasetId) return

        let ignore = false

        apiFetch(
            `/api/datasets/${selectedDatasetId}/profile`
        )
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch dataset analytics')
                }
                return response.json()
            })
            .then(data => {
                if (!ignore) {
                    setDatasetProfile(data)
                    setProfileError('')
                    setProfileLoading(false)
                }
            })
            .catch(error => {
                if (!ignore) {
                    setProfileError(error.message)
                    setProfileLoading(false)
                }
            })

        return () => {
            ignore = true
        }
    }, [selectedDatasetId, authData?.token])

    // Fetch 30-day sales forecast
    useEffect(() => {
        if (!authData?.token) return
        let ignore = false

        async function fetchForecast() {
            setForecastLoading(true)
            setForecastError('')

            try {
                const response = await fetch(
                    '/forecast/next-30-days'
                )

                if (!response.ok) {
                    throw new Error('Failed to fetch sales forecast')
                }

                const data = await response.json()

                if (!ignore) {
                    setForecastData(data)
                }

            } catch (error) {
                if (!ignore) {
                    setForecastError(error.message)
                }
            } finally {
                if (!ignore) {
                    setForecastLoading(false)
                }
            }
        }

        fetchForecast()

        return () => {
            ignore = true
        }
    }, [authData?.token])

    // Add order
    async function addOrder(event) {
        event.preventDefault()

        try {
            const response = await apiFetch(
                '/api/orders',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        productName: orderForm.productName,
                        quantity: Number(orderForm.quantity),
                        totalAmount: Number(orderForm.totalAmount)
                    })
                }
            )

            if (!response.ok) {
                throw new Error('Failed to create order')
            }

            setOrderForm({
                productName: '',
                quantity: '',
                totalAmount: ''
            })

            await fetchDashboardData()
            await fetchOrders()

        } catch (error) {
            console.error('Error adding order:', error)
        }
    }

    // Delete specific order
    async function deleteOrder(orderId) {
        try {
            const response = await apiFetch(
                `/api/orders/${orderId}`,
                { method: 'DELETE' }
            )

            if (!response.ok) {
                throw new Error('Failed to delete order')
            }

            await fetchDashboardData()
            await fetchOrders()

        } catch (error) {
            console.error('Error deleting order:', error)
        }
    }

    // Start editing order
    function startEdit(order) {
        setEditingOrderId(order.id)

        setEditForm({
            productName: order.productName,
            quantity: order.quantity,
            totalAmount: order.totalAmount
        })
    }

    // Cancel editing
    function cancelEdit() {
        setEditingOrderId(null)

        setEditForm({
            productName: '',
            quantity: '',
            totalAmount: ''
        })
    }

    // Update order
    async function updateOrder(orderId) {
        try {
            const response = await apiFetch(
                `/api/orders/${orderId}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        productName: editForm.productName,
                        quantity: Number(editForm.quantity),
                        totalAmount: Number(editForm.totalAmount)
                    })
                }
            )

            if (!response.ok) {
                throw new Error('Failed to update order')
            }

            cancelEdit()
            await fetchOrders()
            await fetchDashboardData()

        } catch (error) {
            console.error('Error updating order:', error)
        }
    }

    // Upload CSV and Excel datasets
    async function uploadDataset(event) {
        event.preventDefault()

        if (!selectedFile) {
            setUploadMessage('Please select a CSV or Excel file')
            setUploadError(true)
            return
        }

        const formData = new FormData()
        formData.append('file', selectedFile)

        try {
            setUploading(true)
            setUploadMessage('')
            setUploadError(false)

            const response = await apiFetch(
                '/api/datasets/upload',
                {
                    method: 'POST',
                    body: formData
                }
            )

            const result = await response.json()

            if (!response.ok) {
                throw new Error(
                    result.message || 'Dataset upload failed'
                )
            }

            setUploadMessage(
                result.message || 'Dataset uploaded successfully'
            )

            setSelectedFile(null)

            const fileInput = document.getElementById('datasetFile')

            if (fileInput) {
                fileInput.value = ''
            }

            const datasetsResponse = await apiFetch(
                '/api/datasets'
            )

            if (!datasetsResponse.ok) {
                throw new Error(
                    'Upload succeeded, but dataset list refresh failed'
                )
            }

            const updatedDatasets = await datasetsResponse.json()

            setDatasets(updatedDatasets)

            if (updatedDatasets.length > 0 && !selectedDatasetId) {
                setProfileLoading(true)
                setSelectedDatasetId(String(updatedDatasets[0].id))
            }

        } catch (error) {
            setUploadMessage(error.message)
            setUploadError(true)
        } finally {
            setUploading(false)
        }
    }

    if (!authData?.token) {
        return <Auth onLogin={handleLogin} />
    }

    return (
        <div>
            <div className="app-layout">

                <Sidebar
                    activeSection={activeSection}
                    onSectionChange={handleSectionChange}
                    onLogout={handleLogout}
                    username={authData.username}
                    role={authData.role}
                />

                <div className="dashboard" id="dashboard">

                <Welcome />

                {/* Dashboard KPIs */}
                <div className="kpi-grid">

                    <InfoCard
                        title="Total Revenue"
                        value={`₹${dashboardData.totalRevenue.toLocaleString('en-IN')}`}
                    />

                    <InfoCard
                        title="Total Orders"
                        value={dashboardData.totalOrders}
                    />

                    <InfoCard
                        title="Defect Rate"
                        value={`${dashboardData.defectRate}%`}
                    />

                </div>

                {/* Existing Dashboard Charts */}
                <div className="chart-grid">
                    <RevenueChart token={authData.token} />
                    <OrdersChart token={authData.token} />
                </div>

                <div className="orders-section" id="orders">
                    <h2>Orders Management</h2>

                {/* Order Actions */}
                <div className="actions">

                    <form onSubmit={addOrder}>
                        <input
                            type="text"
                            placeholder="Product Name"
                            value={orderForm.productName}
                            onChange={e => setOrderForm({
                                ...orderForm,
                                productName: e.target.value
                            })}
                            required
                        />

                        <input
                            type="number"
                            placeholder="Quantity"
                            min="1"
                            value={orderForm.quantity}
                            onChange={e => setOrderForm({
                                ...orderForm,
                                quantity: e.target.value
                            })}
                            required
                        />

                        <input
                            type="number"
                            placeholder="Total Amount"
                            min="0"
                            step="0.01"
                            value={orderForm.totalAmount}
                            onChange={e => setOrderForm({
                                ...orderForm,
                                totalAmount: e.target.value
                            })}
                            required
                        />

                        <button type="submit">Add Order</button>
                    </form>

                </div>

                    <table>
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Product Name</th>
                                <th>Quantity</th>
                                <th>Total Amount</th>
                                <th>Created At</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {orders.length === 0 ? (
                                <tr>
                                    <td colSpan="6">No orders available</td>
                                </tr>
                            ) : (
                                orders.map(order => (
                                    <tr key={order.id}>
                                        <td>{order.id}</td>

                                        {editingOrderId === order.id ? (
                                            <>
                                                <td>
                                                    <input
                                                        type="text"
                                                        value={editForm.productName}
                                                        onChange={e => setEditForm({
                                                            ...editForm,
                                                            productName: e.target.value
                                                        })}
                                                        required
                                                    />
                                                </td>

                                                <td>
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        value={editForm.quantity}
                                                        onChange={e => setEditForm({
                                                            ...editForm,
                                                            quantity: e.target.value
                                                        })}
                                                        required
                                                    />
                                                </td>

                                                <td>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={editForm.totalAmount}
                                                        onChange={e => setEditForm({
                                                            ...editForm,
                                                            totalAmount: e.target.value
                                                        })}
                                                        required
                                                    />
                                                </td>

                                                <td>{order.createdAt}</td>

                                                <td>
                                                    <button
                                                        onClick={() => updateOrder(order.id)}
                                                        disabled={
                                                            !editForm.productName.trim() ||
                                                            Number(editForm.quantity) < 1 ||
                                                            editForm.quantity === '' ||
                                                            editForm.totalAmount === '' ||
                                                            Number(editForm.totalAmount) < 0
                                                        }
                                                    >
                                                        Save
                                                    </button>

                                                    <button onClick={cancelEdit}>
                                                        Cancel
                                                    </button>
                                                </td>
                                            </>
                                        ) : (
                                            <>
                                                <td>{order.productName}</td>
                                                <td>{order.quantity}</td>
                                                <td>
                                                    ₹{Number(order.totalAmount).toLocaleString('en-IN')}
                                                </td>
                                                <td>{order.createdAt}</td>

                                                <td>
                                                    <button onClick={() => startEdit(order)}>
                                                        Edit
                                                    </button>

                                                    <button onClick={() => deleteOrder(order.id)}>
                                                        Delete
                                                    </button>
                                                </td>
                                            </>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="orders-section" id="datasets">
                    <h2>Dataset Management</h2>

                    {/* Dataset Upload */}
                    <form
                        onSubmit={uploadDataset}
                        className="dataset-upload-form"
                    >

                        <h3>Upload Dataset</h3>

                        <input
                            id="datasetFile"
                            type="file"
                            accept=".csv,.xlsx"
                            onChange={event => {
                                setSelectedFile(
                                    event.target.files[0] || null
                                )
                                setUploadMessage('')
                                setUploadError(false)
                            }}
                            required
                        />

                        <button
                            type="submit"
                            disabled={!selectedFile || uploading}
                        >
                            {uploading ? 'Uploading...' : 'Upload Dataset'}
                        </button>

                        {uploadMessage && (
                            <p style={{
                                color: uploadError ? 'red' : 'green',
                                marginTop: '10px'
                            }}>
                                {uploadMessage}
                            </p>
                        )}

                    </form>

                    {/* Uploaded Datasets */}
                    <div className="dataset-list-header">
                        <div>
                            <h3>Uploaded Datasets</h3>
                            <p>{datasets.length} dataset{datasets.length === 1 ? '' : 's'} available</p>
                        </div>
                        <button
                            type="button"
                            className="secondary-button"
                            onClick={() => setShowDatasets(previous => !previous)}
                            aria-expanded={showDatasets}
                        >
                            {showDatasets ? 'Hide Datasets' : 'View Datasets'}
                        </button>
                    </div>

                    {showDatasets && (
                    <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Dataset ID</th>
                                <th>Dataset Name</th>
                                <th>File Type</th>
                                <th>Total Rows</th>
                                <th>Total Columns</th>
                                <th>Uploaded At</th>
                            </tr>
                        </thead>

                        <tbody>
                            {datasets.length === 0 ? (
                                <tr>
                                    <td colSpan="6">No datasets available</td>
                                </tr>
                            ) : (
                                datasets.map(dataset => (
                                    <tr key={dataset.id}>
                                        <td>{dataset.id}</td>
                                        <td>{dataset.datasetName}</td>
                                        <td>{dataset.fileType}</td>
                                        <td>{dataset.totalRows}</td>
                                        <td>{dataset.totalColumns}</td>
                                        <td>{dataset.uploadedAt}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                    </div>
                    )}
                </div>

                <div className="orders-section" id="analytics">
                    <h2>Dataset Analytics</h2>

                    {/* Dataset Selection */}
                    <div style={{ marginBottom: '20px' }}>
                        <label htmlFor="datasetSelect">
                            Select Dataset:
                        </label>

                        <select
                            id="datasetSelect"
                            value={selectedDatasetId}
                            onChange={e => {
                                setDatasetProfile(null)
                                setProfileError('')
                                setProfileLoading(Boolean(e.target.value))
                                setSelectedDatasetId(e.target.value)
                            }}
                            disabled={datasets.length === 0}
                            style={{
                                display: 'block',
                                width: '100%',
                                maxWidth: '400px',
                                padding: '10px',
                                marginTop: '8px'
                            }}
                        >
                            <option value="">Choose a dataset</option>

                            {datasets.map(dataset => (
                                <option key={dataset.id} value={dataset.id}>
                                    {dataset.datasetName} (ID: {dataset.id})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Loading and Error States */}
                    {profileLoading && (
                        <p>Loading dataset analytics...</p>
                    )}

                    {profileError && (
                        <p style={{ color: 'red' }}>
                            {profileError}
                        </p>
                    )}

                    {!profileLoading && !profileError && !datasetProfile && (
                        <p>
                            {datasets.length === 0
                                ? 'Upload a dataset to view analytics.'
                                : 'Select a dataset to view its analytics.'}
                        </p>
                    )}

                    {/* Analytics Results */}
                    {datasetProfile && !profileLoading && (

                        <div>

                            <div className="analytics-tabs" role="tablist" aria-label="Dataset analytics sections">
                                <button type="button" className={analyticsTab === 'overview' ? 'active' : ''} onClick={() => setAnalyticsTab('overview')}>Overview</button>
                                <button type="button" className={analyticsTab === 'columns' ? 'active' : ''} onClick={() => setAnalyticsTab('columns')}>Column Information</button>
                                <button type="button" className={analyticsTab === 'quality' ? 'active' : ''} onClick={() => setAnalyticsTab('quality')}>Data Quality</button>
                                <button type="button" className={analyticsTab === 'business' ? 'active' : ''} onClick={() => setAnalyticsTab('business')}>Business Insights</button>
                            </div>

                            <div className="analytics-tab-content">
                                {analyticsTab === 'overview' && (
                                    <div>
                            {/* Dataset Overview */}
                            <h3>Dataset Overview</h3>

                            <div className="kpi-grid">

                                <InfoCard
                                    title="Total Rows"
                                    value={datasetProfile.totalRows}
                                />

                                <InfoCard
                                    title="Total Columns"
                                    value={datasetProfile.totalColumns}
                                />

                                <InfoCard
                                    title="Duplicate Rows"
                                    value={datasetProfile.duplicateRows}
                                />

                                <InfoCard
                                    title="Numeric Columns"
                                    value={datasetProfile.columnTypes?.numericColumns?.length || 0}
                                />

                                <InfoCard
                                    title="Categorical Columns"
                                    value={datasetProfile.columnTypes?.categoricalColumns?.length || 0}
                                />

                            </div>

                                    </div>
                                )}

                                {analyticsTab === 'columns' && (
                                    <div>
                            {/* Column Types */}
                            <h3>Column Information</h3>

                            <p>
                                <strong>Numeric Columns: </strong>
                                {datasetProfile.columnTypes?.numericColumns?.join(', ') || 'None'}
                            </p>

                            <p>
                                <strong>Categorical Columns: </strong>
                                {datasetProfile.columnTypes?.categoricalColumns?.join(', ') || 'None'}
                            </p>

                            {/* Numeric Statistics */}
                            <h3>Numeric Statistics</h3>

                            <table>
                                <thead>
                                    <tr>
                                        <th>Column</th>
                                        <th>Sum</th>
                                        <th>Average</th>
                                        <th>Minimum</th>
                                        <th>Maximum</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {Object.entries(datasetProfile.numericStatistics || {}).length === 0 ? (
                                        <tr>
                                            <td colSpan="5">No numeric statistics available</td>
                                        </tr>
                                    ) : (
                                        Object.entries(datasetProfile.numericStatistics).map(([column, stats]) => (
                                            <tr key={column}>
                                                <td>{column}</td>
                                                <td>{Number(stats.sum).toLocaleString('en-IN')}</td>
                                                <td>{Number(stats.average).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
                                                <td>{stats.minimum}</td>
                                                <td>{stats.maximum}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>

                            {/* Categorical Statistics */}
                            <h3>Categorical Statistics</h3>

                            {Object.entries(datasetProfile.categoricalStatistics || {}).length === 0 ? (
                                <p>No categorical statistics available.</p>
                            ) : (
                                Object.entries(datasetProfile.categoricalStatistics).map(([column, frequencies]) => (
                                    <div key={column} style={{ marginBottom: '20px' }}>
                                        <h4>{column}</h4>

                                        <table>
                                            <thead>
                                                <tr>
                                                    <th>Category</th>
                                                    <th>Frequency</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {Object.entries(frequencies).map(([category, count]) => (
                                                    <tr key={category}>
                                                        <td>{category}</td>
                                                        <td>{count}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ))
                            )}

                                    </div>
                                )}

                                {analyticsTab === 'quality' && (
                                    <div>
                            {/* Missing Value Analysis */}
                            <h3>Missing Value Analysis</h3>

                            <table>
                                <thead>
                                    <tr>
                                        <th>Column</th>
                                        <th>Missing Values</th>
                                        <th>Missing Percentage</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {Object.entries(datasetProfile.missingValues || {}).length === 0 ? (
                                        <tr>
                                            <td colSpan="3">No missing-value information available</td>
                                        </tr>
                                    ) : (
                                        Object.entries(datasetProfile.missingValues).map(([column, count]) => (
                                            <tr key={column}>
                                                <td>{column}</td>
                                                <td>{count}</td>
                                                <td>
                                                    {Number(datasetProfile.missingValuePercentages?.[column] || 0).toFixed(2)}%
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>

                                    </div>
                                )}

                                {analyticsTab === 'business' && (
                                    <div>
                            {/* Revenue by Category */}
                            <h3>Revenue by Category</h3>

                            <table>
                                <thead>
                                    <tr>
                                        <th>Category</th>
                                        <th>Revenue</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {Object.entries(datasetProfile.revenueByCategory || {}).length === 0 ? (
                                        <tr>
                                            <td colSpan="2">No category revenue available</td>
                                        </tr>
                                    ) : (
                                        Object.entries(datasetProfile.revenueByCategory).map(([category, revenue]) => (
                                            <tr key={category}>
                                                <td>{category}</td>
                                                <td>₹{Number(revenue).toLocaleString('en-IN')}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>

{/* Revenue by Region */}
                            <h3>Revenue by Region</h3>

                            <table>
                                <thead>
                                    <tr>
                                        <th>Region</th>
                                        <th>Revenue</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {Object.entries(datasetProfile.revenueByRegion || {}).length === 0 ? (
                                        <tr>
                                            <td colSpan="2">No regional revenue available</td>
                                        </tr>
                                    ) : (
                                        Object.entries(datasetProfile.revenueByRegion).map(([region, revenue]) => (
                                            <tr key={region}>
                                                <td>{region}</td>
                                                <td>₹{Number(revenue).toLocaleString('en-IN')}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>

                            {/* Top Products */}
                            <h3>Top Performing Products</h3>

                            <table>
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Revenue</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {Object.entries(datasetProfile.topProducts || {}).length === 0 ? (
                                        <tr>
                                            <td colSpan="2">No product revenue available</td>
                                        </tr>
                                    ) : (
                                        Object.entries(datasetProfile.topProducts).map(([product, revenue]) => (
                                            <tr key={product}>
                                                <td>{product}</td>
                                                <td>₹{Number(revenue).toLocaleString('en-IN')}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>

                            {/* Dataset Visualizations */}
                            <DatasetCharts datasetProfile={datasetProfile} />
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                </div>

                {/* Sales Forecasting */}
                <div className="orders-section" id="forecasting">

                    <h2>Sales Forecasting</h2>

                    <p>
                        30-day sales predictions generated by the MERQORA
                        forecasting engine.
                    </p>

                    {forecastLoading && (
                        <p>Loading sales forecast...</p>
                    )}

                    {forecastError && (
                        <p style={{ color: 'red' }}>
                            {forecastError}
                        </p>
                    )}

                    {forecastData && !forecastLoading && (

                        <>

                            <div className="kpi-grid">

                                <InfoCard
                                    title="Total Predicted Revenue"
                                    value={`₹${Number(
                                        forecastData.total_predicted_revenue
                                    ).toLocaleString('en-IN', {
                                        maximumFractionDigits: 2
                                    })}`}
                                />

                                <InfoCard
                                    title="Average Daily Revenue"
                                    value={`₹${Number(
                                        forecastData.average_daily_revenue
                                    ).toLocaleString('en-IN', {
                                        maximumFractionDigits: 2
                                    })}`}
                                />

                                <InfoCard
                                    title="Forecast Days"
                                    value={forecastData.forecasts.length}
                                />

                            </div>

                            <p style={{
                                color: '#b45309',
                                background: '#fffbeb',
                                padding: '12px',
                                borderRadius: '8px'
                            }}>
                                {forecastData.note}
                            </p>

                            <ForecastChart
                                forecastData={forecastData.forecasts}
                            />

                            <div className="forecast-details-header">
                                <div>
                                    <h3>Forecast Records</h3>
                                    <p>{forecastData.forecasts.length} daily predictions available</p>
                                </div>
                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={() => setShowForecastDetails(previous => !previous)}
                                    aria-expanded={showForecastDetails}
                                >
                                    {showForecastDetails ? 'Hide Forecast Records' : 'View Forecast Records'}
                                </button>
                            </div>

                            {showForecastDetails && (
                            <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Predicted Sales</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {forecastData.forecasts.map(item => (
                                        <tr key={item.date}>
                                            <td>{item.date}</td>
                                            <td>
                                                ₹{Number(
                                                    item.predicted_sales
                                                ).toLocaleString('en-IN', {
                                                    maximumFractionDigits: 2
                                                })}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            </div>
                            )}

                        </>
                    )}

                </div>
                                {/* AI Assistant */}
                <div className="orders-section" id="ai-assistant">
                    <AiAssistant
                        datasets={datasets}
                        selectedDatasetId={selectedDatasetId}
                        onDatasetChange={setSelectedDatasetId}
                        apiFetch={apiFetch}
                    />
                </div>
                </div>
                </div>
            </div>
    )
}

export default App