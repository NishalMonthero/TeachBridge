
import '../App.css';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function TeacherClassExchange() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [teachers, setTeachers] = useState([]);
    const [requests, setRequests] = useState([]);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);

    const [form, setForm] = useState({
        exchangeTeacherId: '',
        date: '',
        day: '',
        startTime: '',
        endTime: '',
        subject: '',
        className: '',
        reason: ''
    });

    // Read logged-in user
    useEffect(() => {
        try {
            const savedUser = localStorage.getItem('user');

            if (!savedUser) {
                setMessage('Please log in to access Class Exchange.');
                setLoading(false);
                return;
            }

            const loggedInUser = JSON.parse(savedUser);

            // Accept both Teacher and teacher
            if (
                !loggedInUser.id ||
                String(loggedInUser.role).toLowerCase() !== 'teacher'
            ) {
                setMessage('Please log in using a Teacher account.');
                setLoading(false);
                return;
            }

            setUser(loggedInUser);

        } catch (error) {
            setMessage('Unable to read login details. Please log in again.');
            setLoading(false);
        }
    }, []);

    // Load teachers and requests
    useEffect(() => {
        if (user) {
            getTeachers();
            getRequests();
        }
    }, [user]);

    // Get all teachers
    const getTeachers = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/teachers');
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to load teachers');
            }

            setTeachers(
                (data.teachers || []).filter(
                    teacher => teacher._id !== user.id
                )
            );

        } catch (error) {
            setMessage(error.message);
        }
    };

    // Get sent and received requests
    const getRequests = async () => {
        try {
            const response = await fetch(
                `http://localhost:5000/api/class-exchanges/${user.id}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to load requests');
            }

            setRequests(data.classExchanges || []);

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    // Handle form changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'date') {
            const selectedDay = value
                ? new Date(value + 'T00:00:00').toLocaleDateString(
                    'en-US',
                    { weekday: 'long' }
                )
                : '';

            setForm(previous => ({
                ...previous,
                date: value,
                day: selectedDay
            }));
        } else {
            setForm(previous => ({
                ...previous,
                [name]: value
            }));
        }
    };

    // Submit class exchange request
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        try {
            const response = await fetch(
                'http://localhost:5000/api/class-exchanges',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        ...form,
                        teacherId: user.id
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to submit request');
            }

            setMessage('Class exchange request submitted successfully!');

            setForm({
                exchangeTeacherId: '',
                date: '',
                day: '',
                startTime: '',
                endTime: '',
                subject: '',
                className: '',
                reason: ''
            });

            await getRequests();

        } catch (error) {
            setMessage(error.message);
        }
    };

    // Accept or reject request
    const handleResponse = async (requestId, status) => {
        setMessage('');

        try {
            const response = await fetch(
                `http://localhost:5000/api/class-exchanges/${requestId}/status`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        teacherId: user.id,
                        status
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to update request');
            }

            setMessage(data.message);
            await getRequests();

        } catch (error) {
            setMessage(error.message);
        }
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    if (loading) {
        return <div style={{ padding: '30px' }}>Loading Class Exchange...</div>;
    }

    if (!user) {
        return (
            <div style={{ padding: '30px' }}>
                <h2>Class Exchange</h2>
                <p>{message}</p>
                <button onClick={() => navigate('/login')}>
                    Go to Login
                </button>
            </div>
        );
    }

    return (
        <div className="dashboard-layout">

            <aside className="sidebar">
                <h2 className="brand">TeachBridge</h2>

                <p className="menu-heading">MAIN MENU</p>

                <nav className="sidebar-menu">

                    <button className="menu-item"
                        onClick={() => navigate('/teacher-dashboard')}>
                        Dashboard
                    </button>

                    <button className="menu-item"
                        onClick={() => navigate('/teacher-timetable')}>
                        My Timetable
                    </button>

                    <button className="menu-item"
                        onClick={() => navigate('/teacher-leave')}>
                        Apply for Leave
                    </button>

                    <button className="menu-item"
                        onClick={() => navigate('/teacher-calendar')}>
                        Calendar & Holidays
                    </button>

                    <button className="menu-item active">
                        Class Exchange
                    </button>

                    <button className="menu-item"
                        onClick={() => navigate('/student-marks')}>
                        Student Marks
                    </button>

                </nav>

                <button className="menu-item" onClick={handleLogout}>
                    Logout
                </button>
            </aside>

            <main className="dashboard-main">

                <header className="dashboard-header">
                    <div>
                        <h1>Class Exchange</h1>
                        <p>Request another teacher to handle your class</p>
                    </div>
                </header>

                {message && (
                    <p style={{
                        padding: '12px',
                        marginBottom: '15px',
                        background: '#e8f5e9',
                        color: '#256029',
                        borderRadius: '8px'
                    }}>
                        {message}
                    </p>
                )}

                <section className="stat-card">
                    <h2>Send Class Exchange Request</h2>

                    <form onSubmit={handleSubmit}>

                        <label>Select Teacher</label>
                        <select
                            name="exchangeTeacherId"
                            value={form.exchangeTeacherId}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select Teacher</option>

                            {teachers.map(teacher => (
                                <option key={teacher._id} value={teacher._id}>
                                    {teacher.fullName} ({teacher.email})
                                </option>
                            ))}
                        </select>

                        <label>Date</label>
                        <input
                            type="date"
                            name="date"
                            value={form.date}
                            min={new Date().toLocaleDateString('en-CA', {
                                timeZone: 'Asia/Kolkata'
                            })}
                            onChange={handleChange}
                            required
                        />

                        <label>Day</label>
                        <input
                            type="text"
                            value={form.day}
                            readOnly
                            placeholder="Automatically selected"
                        />

                        <label>Start Time</label>
                        <input
                            type="time"
                            name="startTime"
                            value={form.startTime}
                            onChange={handleChange}
                            required
                        />

                        <label>End Time</label>
                        <input
                            type="time"
                            name="endTime"
                            value={form.endTime}
                            onChange={handleChange}
                            required
                        />

                        <label>Subject</label>
                        <input
                            type="text"
                            name="subject"
                            value={form.subject}
                            onChange={handleChange}
                            placeholder="Enter subject"
                            required
                        />

                        <label>Class</label>
                        <input
                            type="text"
                            name="className"
                            value={form.className}
                            onChange={handleChange}
                            placeholder="Example: 5A"
                            required
                        />

                        <label>Reason</label>
                        <textarea
                            name="reason"
                            value={form.reason}
                            onChange={handleChange}
                            placeholder="Enter reason"
                            required
                        />

                        <button type="submit" className="primary-btn">
                            Send Request
                        </button>

                    </form>
                </section>

                <section className="stat-card" style={{ marginTop: '25px' }}>
                    <h2>Class Exchange Requests</h2>

                    {requests.length === 0 ? (
                        <p>No class exchange requests found.</p>
                    ) : (
                        requests.map(request => {
                            const isReceived =
                                String(request.exchangeTeacherId?._id) === String(user.id);

                            return (
                                <div
                                    key={request._id}
                                    style={{
                                        border: '1px solid #ddd',
                                        borderRadius: '10px',
                                        padding: '18px',
                                        marginTop: '15px'
                                    }}
                                >
                                    <h3>{request.subject}</h3>

                                    <p><strong>Class:</strong> {request.className}</p>
                                    <p><strong>Date:</strong> {request.date}</p>
                                    <p><strong>Day:</strong> {request.day}</p>
                                    <p><strong>Time:</strong> {request.startTime} - {request.endTime}</p>
                                    <p><strong>Reason:</strong> {request.reason}</p>
                                    <p><strong>From:</strong> {request.teacherId?.fullName || 'Unknown'}</p>
                                    <p><strong>To:</strong> {request.exchangeTeacherId?.fullName || 'Unknown'}</p>
                                    <p><strong>Request Type:</strong> {isReceived ? 'Received' : 'Sent'}</p>
                                    <p><strong>Status:</strong> {request.status}</p>

                                    {isReceived && request.status === 'Pending' && (
                                        <div style={{
                                            display: 'flex',
                                            gap: '10px',
                                            marginTop: '12px'
                                        }}>
                                            <button
                                                type="button"
                                                onClick={() => handleResponse(request._id, 'Accepted')}
                                                style={{
                                                    background: '#16a34a',
                                                    color: 'white',
                                                    padding: '10px 18px',
                                                    border: 'none',
                                                    borderRadius: '6px',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                Accept
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleResponse(request._id, 'Rejected')}
                                                style={{
                                                    background: '#dc2626',
                                                    color: 'white',
                                                    padding: '10px 18px',
                                                    border: 'none',
                                                    borderRadius: '6px',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </section>

            </main>
        </div>
    );
}

export default TeacherClassExchange;
