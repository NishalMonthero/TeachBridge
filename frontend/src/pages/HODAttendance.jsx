
import { useEffect, useState } from 'react';
import HODLayout from './HODLayout';

function HODAttendance() {
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('All');

    const fetchAttendance = async () => {
        try {
            setLoading(true);
            setMessage('');

            const response = await fetch(
                'http://localhost:5000/api/hod/attendance'
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to fetch attendance');
            }

            setAttendance(data.attendance || []);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAttendance();
    }, []);

    const formatTime = time => {
        if (!time) return '--';

        return new Date(time).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const present = attendance.filter(item =>
        item.status === 'Present' || item.status === 'Checked Out'
    ).length;

    const notChecked = attendance.length - present;

    const filtered = attendance.filter(item => {
        const name = item.teacherName || item.name || '';
        const matchesSearch =
            name.toLowerCase().includes(search.toLowerCase()) ||
            (item.email || '').toLowerCase().includes(search.toLowerCase());

        const matchesFilter =
            filter === 'All' ||
            (filter === 'Present' && presentStatus(item.status)) ||
            (filter === 'Not Checked In' && item.status === 'Not Checked In');

        return matchesSearch && matchesFilter;
    });

    return (
        <HODLayout title="Teachers' Attendance" active="/hod-attendance">

            <section className="hod-page-banner attendance-banner">
                <div>
                    <span>ATTENDANCE MANAGEMENT</span>
                    <h1>Teachers' Attendance</h1>
                    <p>Monitor daily college check-in and check-out records.</p>
                </div>
                <div className="hod-banner-icon">✓</div>
            </section>

            <section className="dashboard-section">
                <div className="stats-grid">
                    <div className="stat-card hod-stat blue">
                        <div className="hod-big-icon blue">♙</div>
                        <p>Total Teachers</p>
                        <h2>{attendance.length}</h2>
                        <span>Registered teachers</span>
                    </div>

                    <div className="stat-card hod-stat green">
                        <div className="hod-big-icon green">✓</div>
                        <p>Present Today</p>
                        <h2>{present}</h2>
                        <span>Checked in today</span>
                    </div>

                    <div className="stat-card hod-stat orange">
                        <div className="hod-big-icon orange">◷</div>
                        <p>Not Checked In</p>
                        <h2>{notChecked}</h2>
                        <span>No check-in recorded</span>
                    </div>
                </div>
            </section>

            <section className="dashboard-section hod-panel">
                <div className="hod-section-title">
                    <div>
                        <h2>Daily Attendance Records</h2>
                        <p>View teacher attendance details</p>
                    </div>
                    <button className="hod-refresh" onClick={fetchAttendance}>
                        ↻ Refresh
                    </button>
                </div>

                <div className="hod-filters">
                    <input
                        type="text"
                        placeholder="Search teacher name or email..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />

                    <select value={filter} onChange={e => setFilter(e.target.value)}>
                        <option>All</option>
                        <option>Present</option>
                        <option>Not Checked In</option>
                    </select>
                </div>

                {loading ? (
                    <p className="hod-message">Loading attendance records...</p>
                ) : message ? (
                    <p className="hod-error">{message}</p>
                ) : (
                    <div className="hod-table-wrap">
                        <table className="hod-table">
                            <thead>
                                <tr>
                                    <th>Teacher</th>
                                    <th>Email</th>
                                    <th>Check In</th>
                                    <th>Check Out</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="hod-empty">
                                            No attendance records found.
                                        </td>
                                    </tr>
                                ) : filtered.map((item, index) => (
                                    <tr key={item._id || item.email || index}>
                                        <td className="hod-teacher-name">
                                            {item.teacherName || item.name || 'Unknown'}
                                        </td>
                                        <td>{item.email || '--'}</td>
                                        <td>{formatTime(item.checkIn)}</td>
                                        <td>{formatTime(item.checkOut)}</td>
                                        <td>
                                            <span className={`hod-status ${
                                                presentStatus(item.status) ? 'approved' : 'pending'
                                            }`}>
                                                {item.status || 'Unknown'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

        </HODLayout>
    );
}

function presentStatus(status) {
    return status === 'Present' || status === 'Checked Out';
}

export default HODAttendance;
