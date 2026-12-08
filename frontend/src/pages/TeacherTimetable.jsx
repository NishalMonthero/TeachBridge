
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';

function TeacherTimetable() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    const [timetable, setTimetable] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchTimetable = async () => {
            if (!user?.id) {
                setMessage('Please login again to view your timetable.');
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(
                    `http://localhost:5000/api/timetable/${user.id}`
                );

                const data = await response.json();

                if (response.ok) {
                    setTimetable(data.timetable || []);
                } else {
                    setMessage(data.message || 'Unable to load timetable');
                }
            } catch (error) {
                setMessage('Unable to connect to server');
            } finally {
                setLoading(false);
            }
        };

        fetchTimetable();
    }, []);

    const days = [
        'Monday', 'Tuesday', 'Wednesday',
        'Thursday', 'Friday', 'Saturday', 'Sunday'
    ];

    const logout = () => {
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

                <p className="menu-heading">TEACHER MENU</p>

                <nav className="sidebar-menu">
                    <button className="menu-item" onClick={() => navigate('/teacher-dashboard')}>
                        Dashboard
                    </button>

                    <button className="menu-item active">
                        My Timetable
                    </button>

                    <button className="menu-item" onClick={() => navigate('/teacher-dashboard#attendance')}>
                        Attendance
                    </button>

                    <button className="menu-item" onClick={() => navigate('/teacher-dashboard#leave')}>
                        Apply for Leave
                    </button>

                    <button className="menu-item" onClick={() => navigate('/teacher-dashboard#calendar')}>
                        Calendar & Holidays
                    </button>

                    <button className="menu-item" onClick={() => navigate('/teacher-dashboard#exchange')}>
                        Class Exchange
                    </button>

                    <button className="menu-item" onClick={() => navigate('/teacher-dashboard#salary')}>
                        My Salary
                    </button>

                    <button className="menu-item" onClick={() => navigate('/student-marks')}>
                        Student Marks
                    </button>
                </nav>

                <div className="sidebar-bottom">
                    <button className="logout-button" onClick={logout}>
                        Logout
                    </button>
                </div>
            </aside>

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <div>
                        <p className="header-label">TEACHER PORTAL</p>
                        <h2>My Timetable</h2>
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

                <section className="dashboard-section">
                    <div className="section-heading">
                        <div>
                            <h2>Weekly Teaching Schedule</h2>
                            <p>View your classes and teaching hours.</p>
                        </div>
                    </div>

                    {loading ? (
                        <p>Loading timetable...</p>
                    ) : message ? (
                        <p>{message}</p>
                    ) : timetable.length === 0 ? (
                        <div className="stat-card">
                            <h3>No Timetable Available</h3>
                            <p>Your HOD/Admin has not assigned any classes yet.</p>
                        </div>
                    ) : (
                        days.map(day => {
                            const dayClasses = timetable.filter(
                                item => item.day === day
                            );

                            if (dayClasses.length === 0) return null;

                            return (
                                <div key={day} className="dashboard-section">
                                    <h3>{day}</h3>

                                    <div className="table-responsive">
                                        <table className="attendance-table">
                                            <thead>
                                                <tr>
                                                    <th>Time</th>
                                                    <th>Subject</th>
                                                    <th>Class</th>
                                                    <th>Room</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {dayClasses.map(item => (
                                                    <tr key={item._id}>
                                                        <td>
                                                            {item.startTime} - {item.endTime}
                                                        </td>
                                                        <td>{item.subject}</td>
                                                        <td>{item.className}</td>
                                                        <td>{item.room || '-'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </section>
            </main>
        </div>
    );
}

export default TeacherTimetable;
