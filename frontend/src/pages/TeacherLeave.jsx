
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';

function TeacherLeave() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    const [leaveType, setLeaveType] = useState('Casual');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [reason, setReason] = useState('');
    const [leaves, setLeaves] = useState([]);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!user || !user.id) {
            navigate('/login');
            return;
        }

        fetchLeaves();
    }, []);

    const fetchLeaves = async () => {
        try {
            const response = await fetch(
                `http://localhost:5000/api/leaves/${user.id}`
            );

            const data = await response.json();

            if (response.ok) {
                setLeaves(data.leaves || []);
            }
        } catch (error) {
            console.log('Error fetching leaves:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        if (fromDate > toDate) {
            setMessage('To date must be after or equal to From date.');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch('http://localhost:5000/api/leaves', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    teacherId: user.id,
                    leaveType,
                    fromDate,
                    toDate,
                    reason
                })
            });

            const data = await response.json();

            if (response.ok) {
                setMessage('Leave application submitted successfully!');

                setLeaveType('Casual');
                setFromDate('');
                setToDate('');
                setReason('');

                fetchLeaves();
            } else {
                setMessage(data.message || 'Unable to submit leave.');
            }
        } catch (error) {
            setMessage('Unable to connect to server.');
        }

        setLoading(false);
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div className="dashboard-layout">

            {/* TEACHER SIDEBAR */}
            <aside className="sidebar">

                <div className="brand">
                    <div className="brand-icon">T</div>
                    <h2>TeachBridge</h2>
                </div>

                <p className="menu-heading">TEACHER MENU</p>

                <nav className="sidebar-menu">

                    <button
                        className="menu-item"
                        onClick={() => navigate('/teacher-dashboard')}
                    >
                        Dashboard
                    </button>

                    <button
                        className="menu-item"
                        onClick={() => navigate('/teacher-timetable')}
                    >
                        My Timetable
                    </button>

                    <button
                        className="menu-item"
                        onClick={() => navigate('/student-attendance')}
                    >
                        Student Attendance
                    </button>

                    <button className="menu-item active">
                        Apply for Leave
                    </button>

                    <button
                        className="menu-item"
                        onClick={() => navigate('/teacher-calendar')}
                    >
                        Calendar & Holidays
                    </button>

                    <button
                        className="menu-item"
                        onClick={() => navigate('/teacher-class-exchange')}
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
                    >
                        Student Marks
                    </button>

                    <button
                        className="menu-item"
                        onClick={() => navigate('/teacher-profile')}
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

            {/* MAIN CONTENT */}
            <main className="dashboard-main">

                <header className="dashboard-header">
                    <div>
                        <p className="header-label">TEACHER PORTAL</p>
                        <h2>Apply for Leave</h2>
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

                <div className="welcome-banner">
                    <h2>Leave Management</h2>
                    <p>
                        Submit your leave application and track the approval
                        status of your requests.
                    </p>
                </div>

                {/* LEAVE APPLICATION FORM */}
                <section className="dashboard-section">

                    <div className="section-heading">
                        <div>
                            <h2>Leave Application Form</h2>
                            <p>Enter the details of your leave request.</p>
                        </div>
                    </div>

                    <div className="stat-card" style={{ padding: '25px' }}>

                        <form onSubmit={handleSubmit}>

                            <label>Leave Type</label>

                            <select
                                value={leaveType}
                                onChange={(e) => setLeaveType(e.target.value)}
                                required
                                style={inputStyle}
                            >
                                <option value="Casual">Casual Leave</option>
                                <option value="Sick">Sick Leave</option>
                                <option value="Personal">Personal Leave</option>
                            </select>

                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                                gap: '20px'
                            }}>

                                <div>
                                    <label>From Date</label>

                                    <input
                                        type="date"
                                        value={fromDate}
                                        onChange={(e) => setFromDate(e.target.value)}
                                        required
                                        style={inputStyle}
                                    />
                                </div>

                                <div>
                                    <label>To Date</label>

                                    <input
                                        type="date"
                                        value={toDate}
                                        min={fromDate || undefined}
                                        onChange={(e) => setToDate(e.target.value)}
                                        required
                                        style={inputStyle}
                                    />
                                </div>

                            </div>

                            <label>Reason for Leave</label>

                            <textarea
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="Enter your reason for leave..."
                                required
                                rows="4"
                                style={{
                                    ...inputStyle,
                                    resize: 'vertical'
                                }}
                            />

                            {message && (
                                <p style={{
                                    color: message.includes('successfully')
                                        ? 'green'
                                        : 'red',
                                    marginTop: '12px'
                                }}>
                                    {message}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    padding: '12px 22px',
                                    background: '#2563eb',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '7px',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    marginTop: '10px',
                                    opacity: loading ? 0.7 : 1
                                }}
                            >
                                {loading ? 'Submitting...' : 'Submit Application'}
                            </button>

                        </form>

                    </div>

                </section>

                {/* LEAVE HISTORY */}
                <section className="dashboard-section">

                    <div className="section-heading">
                        <div>
                            <h2>My Leave Applications</h2>
                            <p>View your submitted leave requests and their status.</p>
                        </div>
                    </div>

                    <div className="stat-card" style={{ padding: '20px' }}>

                        {leaves.length === 0 ? (
                            <p style={{ color: '#64748b' }}>
                                No leave applications found.
                            </p>
                        ) : (

                            <div className="table-responsive">

                                <table className="attendance-table">

                                    <thead>
                                        <tr>
                                            <th>Leave Type</th>
                                            <th>From</th>
                                            <th>To</th>
                                            <th>Reason</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {leaves.map((leave) => (
                                            <tr key={leave._id}>

                                                <td>{leave.leaveType}</td>

                                                <td>{leave.fromDate}</td>

                                                <td>{leave.toDate}</td>

                                                <td>{leave.reason}</td>

                                                <td>
                                                    <span style={{
                                                        color:
                                                            leave.status === 'Approved'
                                                                ? 'green'
                                                                : leave.status === 'Rejected'
                                                                    ? 'red'
                                                                    : '#d97706',
                                                        fontWeight: 'bold'
                                                    }}>
                                                        {leave.status}
                                                    </span>
                                                </td>

                                            </tr>
                                        ))}
                                    </tbody>

                                </table>

                            </div>
                        )}

                    </div>

                </section>

            </main>

        </div>
    );
}

const inputStyle = {
    width: '100%',
    padding: '12px',
    marginTop: '8px',
    marginBottom: '18px',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    boxSizing: 'border-box',
    fontSize: '14px',
    background: 'white'
};

export default TeacherLeave;
