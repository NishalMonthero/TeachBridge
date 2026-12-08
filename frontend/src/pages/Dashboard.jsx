
import '../App.css';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="dashboard-layout">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">T</div>
          <h2>TeachBridge</h2>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <nav className="sidebar-menu">
          <a className="menu-item active" href="#overview">
            <span>⌂</span> Dashboard
          </a>
          <a className="menu-item" href="#activities">
            <span>▣</span> My Activities
          </a>
          <a className="menu-item" href="#reports">
            <span>▤</span> Reports
          </a>
          <a className="menu-item" href="#profile">
            <span>♙</span> My Profile
          </a>
        </nav>

        <div className="sidebar-bottom">
          <button className="logout-button" onClick={handleLogout}>
            ↪ Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main" id="overview">

        <header className="dashboard-header">
          <div>
            <p className="header-label">TEACHER ACTIVITY MANAGEMENT</p>
            <h2>Dashboard</h2>
          </div>

          <div className="user-info">
            <div className="user-avatar">
              {user?.fullName?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <h4>{user?.fullName || 'User'}</h4>
              <p>{user?.role || 'Member'}</p>
            </div>
          </div>
        </header>

        <section className="welcome-banner">
          <div>
            <p className="welcome-small">WELCOME BACK!</p>
            <h1>Hello, {user?.fullName || 'User'} 👋</h1>
            <p>
              Stay organized and keep track of your daily activities.
            </p>
          </div>

          <div className="welcome-decoration">✦</div>
        </section>

        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <h2>Overview</h2>
              <p>Here's what's happening in your workspace.</p>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon blue-icon">▣</div>
              <p>Total Activities</p>
              <h2>0</h2>
              <span>Activities recorded</span>
            </div>

            <div className="stat-card">
              <div className="stat-icon green-icon">✓</div>
              <p>Completed Activities</p>
              <h2>0</h2>
              <span>Successfully completed</span>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange-icon">◷</div>
              <p>Pending Activities</p>
              <h2>0</h2>
              <span>Awaiting completion</span>
            </div>
          </div>
        </section>

        <section className="dashboard-section" id="activities">
          <div className="section-heading">
            <div>
              <h2>Quick Access</h2>
              <p>Access your important activities easily.</p>
            </div>
          </div>

          <div className="quick-grid">

            <div className="quick-card">
              <div className="quick-icon blue-icon">▣</div>
              <h3>My Activities</h3>
              <p>Manage and keep track of your daily activities.</p>
              <a href="#activities">Explore →</a>
            </div>

            <div className="quick-card" id="reports">
              <div className="quick-icon green-icon">▤</div>
              <h3>Activity Reports</h3>
              <p>View your activity records and progress reports.</p>
              <a href="#reports">Explore →</a>
            </div>

            <div className="quick-card" id="profile">
              <div className="quick-icon orange-icon">♙</div>
              <h3>My Profile</h3>
              <p>View your account information and role details.</p>
              <a href="#profile">Explore →</a>
            </div>

          </div>
        </section>

        <footer className="dashboard-footer">
          © 2026 TeachBridge. All rights reserved.
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;
