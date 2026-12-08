
import '../App.css';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

function TeacherDashboard() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    const [attendance, setAttendance] = useState(null);
    const [message, setMessage] = useState('');

    const [overview, setOverview] = useState({
        todaySessions: 0,
        studentsPresentToday: 0,
        pendingLeaves: 0
    });

    const today = new Date().toLocaleDateString('en-CA');

    // Get Teacher College Attendance
    const getAttendance = async () => {
        try {
            const response = await fetch(
                `http://localhost:5000/api/attendance/${user.id}/${today}`
            );

            const data = await response.json();

            if (response.ok) {
                setAttendance(data.attendance);
            }
        } catch (error) {
            console.log(error);
        }
    };

    // Get Dashboard Overview
    const getDashboardOverview = async () => {
        try {
            const response = await fetch(
                `http://localhost:5000/api/teacher-dashboard/${user.id}`
            );

            const data = await response.json();

            if (response.ok) {
                setOverview(data);
            }
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        if (user?.id) {
            getAttendance();
            getDashboardOverview();
        } else {
            navigate('/login');
        }
    }, []);

    // Teacher Check-In
    const handleCheckIn = async () => {
        try {
            const response = await fetch(
                'http://localhost:5000/api/attendance/checkin',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ userId: user.id })
                }
            );

            const data = await response.json();
            setMessage(data.message);

            if (response.ok) {
                setAttendance(data.attendance);
            }
        } catch (error) {
            setMessage('Unable to connect to server');
        }
    };

    // Teacher Check-Out
    const handleCheckOut = async () => {
        try {
            const response = await fetch(
                'http://localhost:5000/api/attendance/checkout',
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ userId: user.id })
                }
            );

            const data = await response.json();
            setMessage(data.message);

            if (response.ok) {
                setAttendance(data.attendance);
            }
        } catch (error) {
            setMessage('Unable to connect to server');
        }
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div className="dashboard-layout">

            {/* Sidebar */}
            <aside className="sidebar">

                <div className="brand">
                    <div className="brand-icon">T</div>
                    <h2>TeachBridge</h2>
                </div>

                <p className="menu-heading">TEACHER MENU</p>

                <nav className="sidebar-menu">

                    <a className="menu-item active" href="#dashboard">
                        Dashboard
                    </a>

                    <button
                        className="menu-item"
                        onClick={() => navigate('/teacher-timetable')}
                        style={{
                            width: '100%',
                            textAlign: 'left',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            font: 'inherit'
                        }}
                    >
                        My Timetable
                    </button>

                    <button
                        className="menu-item"
                        onClick={() => navigate('/student-attendance')}
                        style={{
                            width: '100%',
                            textAlign: 'left',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            font: 'inherit'
                        }}
                    >
                        Student Attendance
                    </button>

                    <button
                        className="menu-item"
                        onClick={() => navigate('/teacher-leave')}
                        style={{
                            width: '100%',
                            textAlign: 'left',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            font: 'inherit'
                        }}
                    >
                        Apply for Leave
                    </button>

                    <button
                        className="menu-item"
                        onClick={() => navigate('/teacher-calendar')}
                        style={{
                            width: '100%',
                            textAlign: 'left',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            font: 'inherit'
                        }}
                    >
                        Calendar & Holidays
                    </button>

                    <button
                        className="menu-item"
                        onClick={() => navigate('/teacher-class-exchange')}
                        style={{
                            width: '100%',
                            textAlign: 'left',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            font: 'inherit'
                        }}
                    >
                        Class Exchange
                    </button>

                    <button
                        className="menu-item"
                        onClick={() => navigate('/teacher-salary')}
                    >
                        My Salary
                    </button>

                    <button
                        className="menu-item"
                        onClick={() => navigate('/student-marks')}
                        style={{
                            width: '100%',
                            textAlign: 'left',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            font: 'inherit'
                        }}
                    >
                        Student Marks
                    </button>

                    <button
                        className="menu-item"
                        onClick={() => navigate('/teacher-profile')}
                        style={{
                            width: '100%',
                            textAlign: 'left',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            font: 'inherit'
                        }}
                    >
                        My Profile
                    </button>

                </nav>

                <div className="sidebar-bottom">
                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>

            </aside>

            {/* Main Dashboard */}
            <main className="dashboard-main" id="dashboard">

                {/* Header */}
                <header className="dashboard-header">

                    <div>
                        <p className="header-label">TEACHER PORTAL</p>
                        <h2>Teacher Dashboard</h2>
                    </div>

                    <div className="user-info">

                        <div className="user-avatar">
                            {user?.fullName?.charAt(0).toUpperCase() || 'T'}
                        </div>

                        <div>
                            <h4>{user?.fullName || 'Teacher'}</h4>
                            <p>Teacher</p>
                        </div>

                    </div>

                </header>

                {/* Welcome Banner */}
                <section className="welcome-banner">

                    <div>
                        <p className="welcome-small">WELCOME BACK!</p>

                        <h1>Hello, {user?.fullName || 'Teacher'} 👋</h1>

                        <p>
                            Manage your teaching schedule and daily activities.
                        </p>
                    </div>

                    <div className="welcome-decoration">✦</div>

                </section>

                {/* College Attendance */}
                <section className="dashboard-section" id="attendance">

                    <div className="section-heading">
                        <div>
                            <h2>College Attendance</h2>
                            <p>Mark your college entry and exit time.</p>
                        </div>
                    </div>

                    <div className="stats-grid">

                        <div className="stat-card">

                            <p>College In-Time</p>

                            <h2>
                                {attendance?.checkIn
                                    ? new Date(attendance.checkIn).toLocaleTimeString()
                                    : '--:--'}
                            </h2>

                            <button
                                onClick={handleCheckIn}
                                disabled={!!attendance?.checkIn}
                            >
                                Check In
                            </button>

                        </div>

                        <div className="stat-card">

                            <p>College Out-Time</p>

                            <h2>
                                {attendance?.checkOut
                                    ? new Date(attendance.checkOut).toLocaleTimeString()
                                    : '--:--'}
                            </h2>

                            <button
                                onClick={handleCheckOut}
                                disabled={
                                    !attendance?.checkIn ||
                                    !!attendance?.checkOut
                                }
                            >
                                Check Out
                            </button>

                        </div>

                    </div>

                    {message && <p>{message}</p>}

                </section>

                {/* My Overview */}
                <section className="dashboard-section">

                    <div className="section-heading">
                        <div>
                            <h2>My Overview</h2>
                            <p>Your teaching activities at a glance.</p>
                        </div>
                    </div>

                    <div className="stats-grid">

                        <div className="stat-card">
                            <p>Today's Sessions</p>
                            <h2>{overview.todaySessions}</h2>
                            <span>Scheduled sessions</span>
                        </div>

                        <div className="stat-card">
                            <p>Students Present Today</p>
                            <h2>{overview.studentsPresentToday}</h2>
                            <span>Based on saved student attendance</span>
                        </div>

                        <div className="stat-card">
                            <p>Pending Leaves</p>
                            <h2>{overview.pendingLeaves}</h2>
                            <span>Leave requests awaiting approval</span>
                        </div>

                    </div>

                </section>

                {/* Quick Access */}
                <section className="dashboard-section">

                    <div className="section-heading">
                        <div>
                            <h2>Quick Access</h2>
                            <p>Access your important sections.</p>
                        </div>
                    </div>

                    <div className="quick-grid">

                        <div
                            className="quick-card"
                            id="timetable"
                            onClick={() => navigate('/teacher-timetable')}
                        >
                            <h3>My Timetable</h3>
                            <p>View your daily teaching schedule.</p>
                        </div>

                        <div
                            className="quick-card"
                            onClick={() => navigate('/student-attendance')}
                        >
                            <h3>Student Attendance</h3>
                            <p>Mark and view student attendance.</p>
                        </div>

                        <div
                            className="quick-card"
                            id="leave"
                            onClick={() => navigate('/teacher-leave')}
                        >
                            <h3>Apply for Leave</h3>
                            <p>Submit and track your leave requests.</p>
                        </div>

                        <div
                            className="quick-card"
                            id="calendar"
                            onClick={() => navigate('/teacher-calendar')}
                        >
                            <h3>Calendar & Holidays</h3>
                            <p>View holidays for the entire year.</p>
                        </div>

                        <div
                            className="quick-card"
                            id="exchange"
                            onClick={() => navigate('/teacher-class-exchange')}
                        >
                            <h3>Class Exchange</h3>
                            <p>Request another teacher to handle your class.</p>
                        </div>

                        <div
                            className="quick-card"
                            id="salary"
                            onClick={() => navigate('/teacher-salary')}
                        >
                            <h3>My Salary</h3>
                            <p>View your personal salary details.</p>
                        </div>

                    </div>

                </section>

                {/* Footer */}
                <footer className="dashboard-footer">
                    © 2026 TeachBridge. All rights reserved.
                </footer>

            </main>

        </div>
    );
}

export default TeacherDashboard;
