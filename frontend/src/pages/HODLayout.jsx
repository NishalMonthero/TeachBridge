
import '../App.css';
import { useNavigate } from 'react-router-dom';

function HODLayout({ title, active, children }) {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    const menuItems = [
        { label: 'Dashboard', path: '/hod-dashboard', icon: '⌂' },
        { label: "Teachers' Attendance", path: '/hod-attendance', icon: '✓' },
        { label: "Teachers' Timetable", path: '/hod-timetable', icon: '▦' },
        { label: 'Leave Approvals', path: '/hod-leaves', icon: '◷' },
        { label: 'Free Teacher Availability', path: '/hod-availability', icon: '♙' },
        { label: 'My Profile', path: '/hod-profile', icon: '◎' }
    ];

    const logout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div className="dashboard-layout hod-layout">
            <aside className="sidebar hod-sidebar">
                <div className="brand">
                    <div className="brand-icon">T</div>
                    <h2>TeachBridge</h2>
                </div>

                <p className="menu-heading">HOD MENU</p>

                <nav className="sidebar-menu">
                    {menuItems.map(item => (
                        <button
                            key={item.path}
                            className={`menu-item ${active === item.path ? 'active' : ''}`}
                            onClick={() => navigate(item.path)}
                        >
                            <span>{item.icon}</span>
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <button className="logout-button" onClick={logout}>
                        ↪ Logout
                    </button>
                </div>
            </aside>

            <main className="dashboard-main hod-main">
                <header className="dashboard-header">
                    <div>
                        <p className="header-label">DEPARTMENT MANAGEMENT</p>
                        <h2>{title}</h2>
                    </div>

                    <div className="user-info">
                        <div className="user-avatar">
                            {user?.fullName?.charAt(0).toUpperCase() || 'H'}
                        </div>
                        <div>
                            <h4>{user?.fullName || 'HOD'}</h4>
                            <p>Head of Department</p>
                        </div>
                    </div>
                </header>

                {children}

                <footer className="dashboard-footer">
                    © 2026 TeachBridge. All rights reserved.
                </footer>
            </main>
        </div>
    );
}

export default HODLayout;
