
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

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
        <div style={{
            minHeight: '100vh',
            background: '#f4f6fb',
            fontFamily: 'Arial, sans-serif'
        }}>

            <header style={{
                background: '#172554',
                color: 'white',
                padding: '18px 30px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <h2>TeachBridge</h2>

                <button onClick={handleLogout} style={{
                    padding: '10px 18px',
                    background: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer'
                }}>
                    Logout
                </button>
            </header>

            <main style={{
                maxWidth: '1000px',
                margin: '30px auto',
                padding: '20px'
            }}>

                <button
                    onClick={() => navigate('/teacher-dashboard')}
                    style={backButton}
                >
                    ← Back to Dashboard
                </button>

                <h1 style={{ color: '#172554' }}>
                    Calendar & Holidays
                </h1>

                <p style={{ color: '#64748b' }}>
                    View your college calendar and upcoming holidays.
                </p>

                <section style={cardStyle}>

                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '25px'
                    }}>
                        <button
                            onClick={() => changeMonth(-1)}
                            style={monthButton}
                        >
                            ❮
                        </button>

                        <h2 style={{ color: '#172554' }}>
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
                        gridTemplateColumns: 'repeat(7, 1fr)',
                        gap: '8px'
                    }}>
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
                            .map(day => (
                                <div key={day} style={{
                                    textAlign: 'center',
                                    padding: '10px 2px',
                                    fontWeight: 'bold',
                                    color: '#64748b'
                                }}>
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
                                        color: holiday ? '#b91c1c' : '#172554',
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

                </section>

                <section style={cardStyle}>
                    <h2 style={{ color: '#172554' }}>
                        Selected Date
                    </h2>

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
                </section>

                <section style={cardStyle}>
                    <h2 style={{ color: '#172554' }}>
                        Upcoming Holidays
                    </h2>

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
                </section>

            </main>
        </div>
    );
}

const cardStyle = {
    background: 'white',
    padding: '25px',
    borderRadius: '12px',
    marginTop: '25px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
};

const backButton = {
    padding: '10px 16px',
    border: 'none',
    background: '#dbeafe',
    color: '#1d4ed8',
    borderRadius: '6px',
    cursor: 'pointer',
    marginBottom: '20px'
};

const monthButton = {
    padding: '10px 16px',
    border: 'none',
    background: '#dbeafe',
    color: '#1d4ed8',
    borderRadius: '6px',
    cursor: 'pointer'
};

export default TeacherCalendar;
