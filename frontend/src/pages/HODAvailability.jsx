
import { useEffect, useState } from 'react';
import HODLayout from './HODLayout';

const API = 'http://localhost:5000';

function HODAvailability() {
    const [teachers, setTeachers] = useState([]);
    const [timetables, setTimetables] = useState([]);
    const [day, setDay] = useState('Monday');
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('10:00');
    const [loading, setLoading] = useState(true);
    const [searched, setSearched] = useState(false);
    const [error, setError] = useState('');

    const days = [
        'Monday', 'Tuesday', 'Wednesday', 'Thursday',
        'Friday', 'Saturday', 'Sunday'
    ];

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [teacherRes, timetableRes] = await Promise.all([
                fetch(`${API}/api/teachers`),
                fetch(`${API}/api/hod/timetable`)
            ]);

            const teacherData = await teacherRes.json();
            const timetableData = await timetableRes.json();

            if (!teacherRes.ok || !timetableRes.ok) {
                throw new Error('Unable to load teacher schedules');
            }

            setTeachers(teacherData.teachers || []);
            setTimetables(
                timetableData.timetable || timetableData.timetables || []
            );
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const toMinutes = time => {
        const [hours, minutes] = time.split(':').map(Number);
        return hours * 60 + minutes;
    };

    const availableTeachers = teachers.filter(teacher => {
        const hasConflict = timetables.some(item => {
            const id = item.teacherId?._id || item.teacherId;

            if (id !== teacher._id || item.day !== day) return false;

            const requestedStart = toMinutes(startTime);
            const requestedEnd = toMinutes(endTime);
            const classStart = toMinutes(item.startTime);
            const classEnd = toMinutes(item.endTime);

            return requestedStart < classEnd && requestedEnd > classStart;
        });

        return !hasConflict;
    });

    const searchAvailability = e => {
        e.preventDefault();

        if (startTime >= endTime) {
            setError('End time must be later than start time.');
            return;
        }

        setError('');
        setSearched(true);
    };

    return (
        <HODLayout title="Free Teacher Availability" active="/hod-availability">

            <section className="hod-page-banner availability-banner">
                <div>
                    <span>TEACHER SCHEDULE</span>
                    <h1>Free Teacher Availability</h1>
                    <p>Find teachers who have no scheduled class during a selected period.</p>
                </div>
                <div className="hod-banner-icon">♙</div>
            </section>

            <section className="dashboard-section hod-panel">
                <div className="hod-section-title">
                    <div>
                        <h2>Find Available Teachers</h2>
                        <p>Select a day and time period to check availability.</p>
                    </div>
                </div>

                <form onSubmit={searchAvailability}>
                    <div className="hod-form-grid">
                        <div className="hod-field">
                            <label>Select Day</label>
                            <select value={day} onChange={e => setDay(e.target.value)}>
                                {days.map(item => <option key={item}>{item}</option>)}
                            </select>
                        </div>

                        <div className="hod-field">
                            <label>Start Time</label>
                            <input type="time" value={startTime}
                                onChange={e => setStartTime(e.target.value)} required />
                        </div>

                        <div className="hod-field">
                            <label>End Time</label>
                            <input type="time" value={endTime}
                                onChange={e => setEndTime(e.target.value)} required />
                        </div>
                    </div>

                    <div className="hod-form-actions">
                        <button className="hod-primary-btn" type="submit">
                            Search Availability
                        </button>
                    </div>
                </form>

                {error && <p className="hod-error">{error}</p>}
            </section>

            {searched && (
                <section className="dashboard-section hod-panel">
                    <div className="hod-section-title">
                        <div>
                            <h2>Availability Results</h2>
                            <p>{day}, {startTime} to {endTime}</p>
                        </div>
                        <span className="hod-result-count">
                            {availableTeachers.length} Available
                        </span>
                    </div>

                    {loading ? <p className="hod-message">Loading...</p> :
                        availableTeachers.length === 0 ? (
                            <div className="hod-empty-card">
                                <div>◷</div>
                                <h3>No available teachers</h3>
                                <p>All teachers have a scheduled class during this period.</p>
                            </div>
                        ) : (
                            <div className="hod-available-grid">
                                {availableTeachers.map(teacher => (
                                    <div className="hod-available-card" key={teacher._id}>
                                        <div className="hod-available-avatar">
                                            {teacher.fullName?.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h3>{teacher.fullName}</h3>
                                            <p>{teacher.email}</p>
                                            <span>Available during selected period</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                </section>
            )}

        </HODLayout>
    );
}

export default HODAvailability;
