
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HODLayout from './HODLayout';

function HODDashboard() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    const [teachers, setTeachers] = useState(0);
    const [present, setPresent] = useState(0);
    const [pendingLeaves, setPendingLeaves] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOverview();
    }, []);

    const fetchOverview = async () => {
        try {
            const [teacherRes, attendanceRes, leaveRes] = await Promise.all([
                fetch('http://localhost:5000/api/teachers'),
                fetch('http://localhost:5000/api/hod/attendance'),
                fetch('http://localhost:5000/api/hod/leaves')
            ]);

            const teacherData = await teacherRes.json();
            const attendanceData = await attendanceRes.json();
            const leaveData = await leaveRes.json();

            if (teacherRes.ok) {
                setTeachers((teacherData.teachers || []).length);
            }

            if (attendanceRes.ok) {
                const records = attendanceData.attendance || [];
                setPresent(records.filter(item =>
                    item.status === 'Present' || item.status === 'Checked Out'
                ).length);
            }

            if (leaveRes.ok) {
                setPendingLeaves((leaveData.leaves || []).filter(
                    item => item.status === 'Pending'
                ).length);
            }
        } catch (error) {
            console.error('Dashboard error:', error);
        } finally {
            setLoading(false);
        }
    };

    const cards = [
        {
            title: 'Total Teachers',
            value: teachers,
            note: 'Registered teachers',
            icon: '♙',
            color: 'blue'
        },
        {
            title: 'Present Today',
            value: present,
            note: 'Teachers checked in',
            icon: '✓',
            color: 'green'
        },
        {
            title: 'Pending Leaves',
            value: pendingLeaves,
            note: 'Awaiting approval',
            icon: '◷',
            color: 'orange'
        }
    ];

    const management = [
        {
            title: "Teachers' Attendance",
            description: 'Monitor daily teacher check-in and check-out records.',
            icon: '✓',
            color: 'green',
            path: '/hod-attendance'
        },
        {
            title: "Teachers' Timetable",
            description: 'Add, edit and manage teacher teaching schedules.',
            icon: '▦',
            color: 'blue',
            path: '/hod-timetable'
        },
        {
            title: 'Leave Approvals',
            description: 'Review and respond to teacher leave applications.',
            icon: '◷',
            color: 'orange',
            path: '/hod-leaves'
        },
        {
            title: 'Free Teacher Availability',
            description: 'Find teachers available during a selected period.',
            icon: '♙',
            color: 'purple',
            path: '/hod-availability'
        },
        {
            title: 'My Profile',
            description: 'View your HOD account information.',
            icon: '◎',
            color: 'pink',
            path: '/hod-profile'
        }
    ];

    return (
        <HODLayout title="HOD Dashboard" active="/hod-dashboard">

            <section className="hod-welcome">
                <div>
                    <span>WELCOME BACK!</span>
                    <h1>Hello, {user?.fullName || 'HOD'} 👋</h1>
                    <p>Manage your department and monitor teacher activities.</p>
                </div>
                <div className="hod-welcome-symbol">✦</div>
            </section>

            <section className="dashboard-section">
                <div className="hod-section-title">
                    <div>
                        <h2>Department Overview</h2>
                        <p>Your department's current summary</p>
                    </div>
                    <button className="hod-refresh" onClick={fetchOverview}>
                        ↻ Refresh
                    </button>
                </div>

                <div className="stats-grid">
                    {cards.map(card => (
                        <div className={`stat-card hod-stat ${card.color}`} key={card.title}>
                            <div className={`hod-big-icon ${card.color}`}>
                                {card.icon}
                            </div>
                            <p>{card.title}</p>
                            <h2>{loading ? '...' : card.value}</h2>
                            <span>{card.note}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section className="dashboard-section">
                <div className="hod-section-title">
                    <div>
                        <h2>Department Management</h2>
                        <p>Choose a section to continue</p>
                    </div>
                </div>

                <div className="hod-management-grid">
                    {management.map(item => (
                        <button
                            className="hod-management-card"
                            key={item.path}
                            onClick={() => navigate(item.path)}
                        >
                            <div className={`hod-management-icon ${item.color}`}>
                                {item.icon}
                            </div>
                            <h3>{item.title}</h3>
                            <p>{item.description}</p>
                            <span>Open section →</span>
                        </button>
                    ))}
                </div>
            </section>

        </HODLayout>
    );
}

export default HODDashboard;
