
import '../App.css';
import { useNavigate } from 'react-router-dom';

function AdminDashboard() {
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

        <p className="menu-heading">ADMIN MENU</p>

        <nav className="sidebar-menu">
          <a className="menu-item active" href="#dashboard">Dashboard</a>
          <a className="menu-item" href="#users">Manage Users</a>
          <a className="menu-item" href="#subjects">Subjects & Classes</a>
          <a className="menu-item" href="#timetable">Create Timetable</a>
          <a className="menu-item" href="#attendance">Manage Attendance</a>
          <a className="menu-item" href="#leave">Leave Rules</a>
          <a className="menu-item" href="#calendar">Annual Holiday Calendar</a>
          <a className="menu-item" href="#exchange">Class Exchanges</a>
          <a className="menu-item" href="#salary">Salary Management</a>
          <a className="menu-item" href="#reports">Reports</a>
          <a className="menu-item" href="#settings">System Settings</a>
        </nav>

        <div className="sidebar-bottom">
          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main" id="dashboard">

        <header className="dashboard-header">
          <div>
            <p className="header-label">INSTITUTION MANAGEMENT</p>
            <h2>Admin Dashboard</h2>
          </div>

          <div className="user-info">
            <div className="user-avatar">
              {user?.fullName?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div>
              <h4>{user?.fullName || 'Admin'}</h4>
              <p>Administrator</p>
            </div>
          </div>
        </header>

        <section className="welcome-banner">
          <div>
            <p className="welcome-small">WELCOME BACK!</p>
            <h1>Hello, {user?.fullName || 'Admin'} 👋</h1>
            <p>Manage institution users, schedules and operations.</p>
          </div>
          <div className="welcome-decoration">✦</div>
        </section>

        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <h2>Institution Overview</h2>
              <p>Monitor the institution's activities.</p>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon blue-icon">♙</div>
              <p>Total Teachers</p>
              <h2>0</h2>
              <span>Registered teachers</span>
            </div>

            <div className="stat-card">
              <div className="stat-icon green-icon">✓</div>
              <p>Total HODs</p>
              <h2>0</h2>
              <span>Department heads</span>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange-icon">▣</div>
              <p>Total Sessions</p>
              <h2>0</h2>
              <span>Scheduled sessions</span>
            </div>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <h2>Administration</h2>
              <p>Manage all major institution operations.</p>
            </div>
          </div>

          <div className="quick-grid">

            <div className="quick-card" id="users">
              <h3>Manage Users</h3>
              <p>Add, update and manage teacher and HOD accounts.</p>
            </div>

            <div className="quick-card" id="subjects">
              <h3>Subjects & Classes</h3>
              <p>Assign subjects, classes and teachers.</p>
            </div>

            <div className="quick-card" id="timetable">
              <h3>Create Timetable</h3>
              <p>Prepare and update teaching schedules.</p>
            </div>

            <div className="quick-card" id="attendance">
              <h3>Manage Attendance</h3>
              <p>Configure and review teacher attendance.</p>
            </div>

            <div className="quick-card" id="leave">
              <h3>Leave Rules</h3>
              <p>Set leave types and leave balances.</p>
            </div>

            <div className="quick-card" id="calendar">
              <h3>Annual Holiday Calendar</h3>
              <p>Add and update holidays for all 12 months.</p>
            </div>

            <div className="quick-card" id="exchange">
              <h3>Class Exchanges</h3>
              <p>Monitor teacher substitution and exchange records.</p>
            </div>

            <div className="quick-card" id="salary">
              <h3>Salary Management</h3>
              <p>Manage restricted teacher salary information.</p>
            </div>

            <div className="quick-card" id="reports">
              <h3>Reports</h3>
              <p>View institution-wide attendance and session reports.</p>
            </div>

            <div className="quick-card" id="settings">
              <h3>System Settings</h3>
              <p>Manage institution settings and permissions.</p>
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

export default AdminDashboard;
