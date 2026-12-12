
function Sidebar({ activeSection, onSectionChange, onLogout, username, role }) {

    const menuItems = [
        { id: 'dashboard', icon: '▦', label: 'Dashboard' },
        { id: 'orders', icon: '▤', label: 'Orders' },
        { id: 'datasets', icon: '▧', label: 'Datasets' },
        { id: 'analytics', icon: '◫', label: 'Analytics' },
        { id: 'forecasting', icon: '↗', label: 'Forecasting' },
        { id: 'ai-assistant', icon: '✦', label: 'AI Assistant' }
    ]

    return (
        <aside className="sidebar">

            <div className="sidebar-brand">
                <div className="brand-logo">M</div>
                <div>
                    <h2>MERQORA</h2>
                    <span>Enterprise Intelligence</span>
                </div>
            </div>

            <div className="sidebar-menu">
                <p className="sidebar-label">WORKSPACE</p>

                {menuItems.map(item => (
                    <button
                        key={item.id}
                        className={`sidebar-link ${
                            activeSection === item.id ? 'active' : ''
                        }`}
                        onClick={() => onSectionChange(item.id)}
                    >
                        <span className="sidebar-icon">{item.icon}</span>
                        <span>{item.label}</span>
                    </button>
                ))}
            </div>

            <div className="sidebar-footer">

                <div className="sidebar-user">
                    <div className="sidebar-user-avatar">
                        {username?.charAt(0).toUpperCase() || 'U'}
                    </div>

                    <div className="sidebar-user-details">
                        <strong>{username || 'User'}</strong>
                        <span>{role || 'USER'}</span>
                    </div>
                </div>

                <button
                    type="button"
                    className="sidebar-logout"
                    onClick={onLogout}
                >
                    ↪ Logout
                </button>

                <div className="sidebar-footer-brand">
                    <span>MERQORA</span>
                    <small>Enterprise Intelligence Platform</small>
                </div>

            </div>

        </aside>
    )
}

export default Sidebar
