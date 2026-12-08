
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';

function TeacherCalendar() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem('user') || 'null');

    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(null);

    const holidays = [
        { date: '2026-12-25', name: 'Christmas', type: 'Holiday' },
        { date: '2027-01-01', name: 'New Year', type: 'Holiday' },
        { date: '2027-01-14', name: 'Makara Sankranti', type: 'Holiday' },
        { date: '2027-01-26', name: 'Republic Day', type: 'Holiday' }
    ];

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const today = new Date();

    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0')
    ].join('-');

    const getDateString = (day) => {
        return [
            year,
            String(month + 1).padStart(2, '0'),
            String(day).padStart(2, '0')
        ].join('-');
    };

    const getHoliday = (day) => {
        return holidays.find(
            holiday => holiday.date === getDateString(day)
        );
    };

    const changeMonth = (value) => {
        setCurrentDate(new Date(year, month + value, 1));
        setSelectedDate(null);
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    const selectedHoliday = selectedDate
        ? getHoliday(selectedDate)
        : null;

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

                    <button
                        className="menu-item"
                        onClick={() => navigate('/teacher-leave')}
                    >
                        Apply for Leave
                    </button>

                    <button className="menu-item active">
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
                        <h2>Calendar & Holidays</h2>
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
                    <h2>College Calendar</h2>
                    <p>
                        View important dates, college holidays and upcoming
                        events throughout the academic year.
                    </p>
                </div>

                {/* CALENDAR */}
                <section className="dashboard-section">

                    <div className="section-heading">
                        <div>
                            <h2>Monthly Calendar</h2>
                            <p>Select a date to view its details.</p>
                        </div>
                    </div>

                    <div className="stat-card" style={{ padding: '25px' }}>

                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '10px',
                            marginBottom: '25px'
                        }}>

                            <button
                                onClick={() => changeMonth(-1)}
                                style={monthButton}
                            >
                                ❮
                            </button>

                            <h2 style={{
                                color: '#172554',
                                margin: 0,
                                textAlign: 'center'
                            }}>
                                {currentDate.toLocaleDateString('en-IN', {
                                    month: 'long',
                                    year: 'numeric'
                                })}
                            </h2>

                            <button
                                onClick={() => changeMonth(1)}
                                style={monthButton}
                            >
                                ❯
                            </button>

                        </div>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                            gap: '8px'
                        }}>

                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
                                .map(day => (
                                    <div
                                        key={day}
                                        style={{
                                            textAlign: 'center',
                                            padding: '10px 2px',
                                            fontWeight: 'bold',
                                            color: '#64748b'
                                        }}
                                    >
                                        {day}
                                    </div>
                                ))}

                            {Array.from({ length: firstDay }).map((_, index) => (
                                <div key={`empty-${index}`} />
                            ))}

                            {Array.from({ length: totalDays }).map((_, index) => {
                                const day = index + 1;
                                const holiday = getHoliday(day);
                                const isToday = getDateString(day) === todayString;
                                const isSelected = selectedDate === day;

                                return (
                                    <button
                                        key={day}
                                        onClick={() => setSelectedDate(day)}
                                        style={{
                                            minWidth: 0,
                                            minHeight: '65px',
                                            borderRadius: '8px',
                                            border: isToday
                                                ? '2px solid #2563eb'
                                                : '1px solid #e2e8f0',
                                            background: isSelected
                                                ? '#dbeafe'
                                                : holiday
                                                    ? '#fee2e2'
                                                    : 'white',
                                            color: holiday
                                                ? '#b91c1c'
                                                : '#172554',
                                            fontWeight: isToday || holiday
                                                ? 'bold'
                                                : 'normal',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {day}

                                        {holiday && (
                                            <div style={{
                                                fontSize: '10px',
                                                marginTop: '5px'
                                            }}>
                                                Holiday
                                            </div>
                                        )}
                                    </button>
                                );
                            })}

                        </div>

                        <div style={{
                            display: 'flex',
                            gap: '20px',
                            flexWrap: 'wrap',
                            marginTop: '25px',
                            color: '#64748b',
                            fontSize: '13px'
                        }}>
                            <span>🔵 Today</span>
                            <span>🔴 College Holiday</span>
                        </div>

                    </div>

                </section>

                {/* SELECTED DATE */}
                <section className="dashboard-section">

                    <div className="section-heading">
                        <div>
                            <h2>Selected Date</h2>
                            <p>Details of the date you selected.</p>
                        </div>
                    </div>

                    <div className="stat-card" style={{ padding: '25px' }}>

                        {!selectedDate ? (
                            <p style={{ color: '#64748b' }}>
                                Select a date from the calendar to view its details.
                            </p>
                        ) : (
                            <>
                                <h3>
                                    {new Date(year, month, selectedDate)
                                        .toLocaleDateString('en-IN', {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric'
                                        })}
                                </h3>

                                {selectedHoliday ? (
                                    <p style={{ color: '#b91c1c' }}>
                                        🎉 {selectedHoliday.name} - {selectedHoliday.type}
                                    </p>
                                ) : (
                                    <p style={{ color: '#64748b' }}>
                                        No holiday information available for this date.
                                    </p>
                                )}
                            </>
                        )}

                    </div>

                </section>

                {/* UPCOMING HOLIDAYS */}
                <section className="dashboard-section">

                    <div className="section-heading">
                        <div>
                            <h2>Upcoming Holidays</h2>
                            <p>Keep track of upcoming college holidays.</p>
                        </div>
                    </div>

                    <div className="stat-card" style={{ padding: '25px' }}>

                        {holidays
                            .filter(holiday => holiday.date >= todayString)
                            .map(holiday => (
                                <div
                                    key={holiday.date}
                                    style={{
                                        padding: '15px 0',
                                        borderBottom: '1px solid #e2e8f0'
                                    }}
                                >
                                    <strong>{holiday.name}</strong>

                                    <p style={{
                                        color: '#64748b',
                                        margin: '5px 0'
                                    }}>
                                        {new Date(holiday.date + 'T00:00:00')
                                            .toLocaleDateString('en-IN', {
                                                day: 'numeric',
                                                month: 'long',
                                                year: 'numeric'
                                            })}
                                    </p>
                                </div>
                            ))}

                    </div>

                </section>

            </main>

        </div>
    );
}

const monthButton = {
    padding: '10px 16px',
    border: 'none',
    background: '#dbeafe',
    color: '#1d4ed8',
    borderRadius: '6px',
    cursor: 'pointer'
};

export default TeacherCalendar;
