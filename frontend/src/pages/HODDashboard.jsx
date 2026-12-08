
import '../App.css';
import { useNavigate } from 'react-router-dom';

function HODDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const menuItems = [
    { label: 'Dashboard', href: '#dashboard' },
    { label: "Teachers' Attendance", href: '#attendance', route: '/hod-attendance' },
    { label: "Teachers' Timetable", href: '#timetable' },
    { label: 'Leave Approvals', href: '#leave' },
    { label: 'Class Exchange', href: '#exchange' },
    { label: 'Free Teacher Availability', href: '#availability' },
    { label: 'Session Reports', href: '#reports' },
    { label: 'My Profile', href: '#profile' }
  ];

  const managementItems = [
    {
      title: "Teachers' Attendance",
      description: 'Monitor daily and session-wise teacher attendance.',
      icon: '✓',
      section: 'attendance',
      route: '/hod-attendance'
    },
    {
      title: "Teachers' Timetable",
      description: "View and manage teachers' schedules and sessions.",
      icon: '▦',
      section: 'timetable'
    },
    {
      title: 'Leave Approvals',
      description: 'Review and approve or reject teacher leave requests.',
      icon: '◷',
      section: 'leave'
    },
    {
      title: 'Class Exchange',
      description: 'Review and manage class exchange requests.',
      icon: '⇄',
      section: 'exchange'
    },
    {
      title: 'Free Teacher Availability',
      description: 'Find teachers available for a particular period.',
      icon: '♙',
      section: 'availability'
    },
    {
      title: 'Session Reports',
      description: 'Review department teaching session reports.',
      icon: '▤',
      section: 'reports'
    }
  ];

  return (
    <div className="dashboard-layout">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">T</div>
          <h2>TeachBridge</h2>
        </div>

        <p className="menu-heading">HOD MENU</p>

        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <a
              key={item.label}
              className={`menu-item ${item.label === 'Dashboard' ? 'active' : ''}`}
              href={item.href}
              onClick={(e) => {
                if (item.route) {
                  e.preventDefault();
                  navigate(item.route);
                }
              }}
            >
              {item.label}
            </a>
          ))}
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
            <p className="header-label">DEPARTMENT MANAGEMENT</p>
            <h2>HOD Dashboard</h2>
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

        <section className="welcome-banner">
          <div>
            <p className="welcome-small">WELCOME BACK!</p>
            <h1>Hello, {user?.fullName || 'HOD'} 👋</h1>
            <p>Monitor teachers and manage department activities.</p>
          </div>
          <div className="welcome-decoration">✦</div>
        </section>

        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <h2>Department Overview</h2>
              <p>Keep track of your department activities.</p>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon blue-icon">♙</div>
              <p>Total Teachers</p>
              <h2>0</h2>
              <span>Teachers in department</span>
            </div>

            <div className="stat-card">
              <div className="stat-icon green-icon">✓</div>
              <p>Attendance</p>
              <h2>0</h2>
              <span>Attendance records</span>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange-icon">◷</div>
              <p>Pending Leaves</p>
              <h2>0</h2>
              <span>Requests awaiting approval</span>
            </div>
          </div>
        </section>

        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <h2>Department Management</h2>
              <p>Manage and monitor your department activities.</p>
            </div>
          </div>

          <div className="quick-grid">
            {managementItems.map((item) => (
              <div
                key={item.section}
                className="quick-card"
                id={item.section}
                onClick={() => {
                  if (item.route) {
                    navigate(item.route);
                  }
                }}
                style={{
                  cursor: item.route ? 'pointer' : 'default'
                }}
              >
                <div className="stat-icon blue-icon">
                  {item.icon}
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="dashboard-footer">
          © 2026 TeachBridge. All rights reserved.
        </footer>

      </main>
    </div>
  );
}

export default HODDashboard;
