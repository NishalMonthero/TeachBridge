
import { useEffect, useState } from 'react';
import HODLayout from './HODLayout';

const API = 'http://localhost:5000';

function HODTimetable() {
    const [teachers, setTeachers] = useState([]);
    const [timetables, setTimetables] = useState([]);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState('');
    const [dayFilter, setDayFilter] = useState('All');

    const emptyForm = {
        teacherId: '',
        day: 'Monday',
        startTime: '',
        endTime: '',
        subject: '',
        className: '',
        room: ''
    };

    const [form, setForm] = useState(emptyForm);

    const days = [
        'Monday', 'Tuesday', 'Wednesday', 'Thursday',
        'Friday', 'Saturday', 'Sunday'
    ];

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        await Promise.all([fetchTeachers(), fetchTimetables()]);
        setLoading(false);
    };

    const fetchTeachers = async () => {
        try {
            const response = await fetch(`${API}/api/teachers`);
            const data = await response.json();
            if (response.ok) setTeachers(data.teachers || []);
        } catch {
            setMessage('Unable to fetch teachers');
        }
    };

    const fetchTimetables = async () => {
        try {
            const response = await fetch(`${API}/api/hod/timetable`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to fetch timetables');
            }

            // Backend returns "timetable", not "timetables".
            setTimetables(data.timetable || data.timetables || []);
        } catch (error) {
            setMessage(error.message);
        }
    };

    const handleChange = e => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
    };

    const handleSubmit = async e => {
        e.preventDefault();
        setMessage('');

        if (form.startTime >= form.endTime) {
            setMessage('End time must be later than start time.');
            return;
        }

        try {
            const url = editingId
                ? `${API}/api/hod/timetable/${editingId}`
                : `${API}/api/hod/timetable`;

            const response = await fetch(url, {
                method: editingId ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to save timetable');
            }

            setMessage(data.message || 'Timetable saved successfully');
            resetForm();
            await fetchTimetables();
        } catch (error) {
            setMessage(error.message);
        }
    };

    const handleEdit = item => {
        setForm({
            teacherId: item.teacherId?._id || item.teacherId || '',
            day: item.day,
            startTime: item.startTime,
            endTime: item.endTime,
            subject: item.subject,
            className: item.className,
            room: item.room || ''
        });

        setEditingId(item._id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async id => {
        if (!window.confirm('Are you sure you want to delete this timetable?')) {
            return;
        }

        try {
            const response = await fetch(`${API}/api/hod/timetable/${id}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to delete timetable');
            }

            setMessage('Timetable deleted successfully');
            if (editingId === id) resetForm();
            await fetchTimetables();
        } catch (error) {
            setMessage(error.message);
        }
    };

    const filtered = timetables.filter(item => {
        const teacherName = item.teacherId?.fullName || '';
        const matchesSearch =
            teacherName.toLowerCase().includes(search.toLowerCase()) ||
            (item.subject || '').toLowerCase().includes(search.toLowerCase()) ||
            (item.className || '').toLowerCase().includes(search.toLowerCase());

        return matchesSearch &&
            (dayFilter === 'All' || item.day === dayFilter);
    });

    return (
        <HODLayout title="Teachers' Timetable" active="/hod-timetable">

            <section className="hod-page-banner timetable-banner">
                <div>
                    <span>TIMETABLE MANAGEMENT</span>
                    <h1>Teachers' Timetable</h1>
                    <p>Create and manage department teaching schedules.</p>
                </div>
                <div className="hod-banner-icon">▦</div>
            </section>

            <section className="dashboard-section hod-panel">
                <div className="hod-section-title">
                    <div>
                        <h2>{editingId ? 'Edit Timetable' : 'Add New Timetable'}</h2>
                        <p>Enter the teacher's session details below.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="hod-form-grid">
                        <div className="hod-field">
                            <label>Select Teacher *</label>
                            <select name="teacherId" value={form.teacherId}
                                onChange={handleChange} required>
                                <option value="">Choose Teacher</option>
                                {teachers.map(teacher => (
                                    <option key={teacher._id} value={teacher._id}>
                                        {teacher.fullName} ({teacher.email})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="hod-field">
                            <label>Day *</label>
                            <select name="day" value={form.day}
                                onChange={handleChange}>
                                {days.map(day => <option key={day}>{day}</option>)}
                            </select>
                        </div>

                        <div className="hod-field">
                            <label>Start Time *</label>
                            <input type="time" name="startTime"
                                value={form.startTime} onChange={handleChange} required />
                        </div>

                        <div className="hod-field">
                            <label>End Time *</label>
                            <input type="time" name="endTime"
                                value={form.endTime} onChange={handleChange} required />
                        </div>

                        <div className="hod-field">
                            <label>Subject *</label>
                            <input name="subject" placeholder="Enter subject"
                                value={form.subject} onChange={handleChange} required />
                        </div>

                        <div className="hod-field">
                            <label>Class *</label>
                            <input name="className" placeholder="Example: 3rd Year CSE"
                                value={form.className} onChange={handleChange} required />
                        </div>

                        <div className="hod-field">
                            <label>Room</label>
                            <input name="room" placeholder="Example: Room 204"
                                value={form.room} onChange={handleChange} />
                        </div>
                    </div>

                    <div className="hod-form-actions">
                        <button className="hod-primary-btn" type="submit">
                            {editingId ? 'Update Timetable' : '+ Save Timetable'}
                        </button>

                        {editingId && (
                            <button className="hod-secondary-btn" type="button"
                                onClick={resetForm}>
                                Cancel
                            </button>
                        )}
                    </div>
                </form>

                {message && <p className="hod-message">{message}</p>}
            </section>

            <section className="dashboard-section hod-panel">
                <div className="hod-section-title">
                    <div>
                        <h2>All Teachers' Timetables</h2>
                        <p>{timetables.length} scheduled sessions</p>
                    </div>
                </div>

                <div className="hod-filters">
                    <input placeholder="Search teacher, subject or class..."
                        value={search} onChange={e => setSearch(e.target.value)} />
                    <select value={dayFilter} onChange={e => setDayFilter(e.target.value)}>
                        <option value="All">All Days</option>
                        {days.map(day => <option key={day}>{day}</option>)}
                    </select>
                </div>

                {loading ? <p className="hod-message">Loading timetables...</p> :
                    <div className="hod-table-wrap">
                        <table className="hod-table">
                            <thead>
                                <tr>
                                    <th>Teacher</th>
                                    <th>Day</th>
                                    <th>Time</th>
                                    <th>Subject</th>
                                    <th>Class</th>
                                    <th>Room</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr><td colSpan="7" className="hod-empty">
                                        No timetable records found.
                                    </td></tr>
                                ) : filtered.map(item => (
                                    <tr key={item._id}>
                                        <td className="hod-teacher-name">
                                            {item.teacherId?.fullName || 'Teacher'}
                                        </td>
                                        <td>{item.day}</td>
                                        <td>{item.startTime} - {item.endTime}</td>
                                        <td>{item.subject}</td>
                                        <td>{item.className}</td>
                                        <td>{item.room || '--'}</td>
                                        <td>
                                            <button className="hod-edit-btn"
                                                onClick={() => handleEdit(item)}>
                                                Edit
                                            </button>
                                            <button className="hod-delete-btn"
                                                onClick={() => handleDelete(item._id)}>
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                }
            </section>

        </HODLayout>
    );
}

export default HODTimetable;
