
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

    useEffect(() => {
        try {
            const savedUser = localStorage.getItem('user');

            if (!savedUser) {
                setMessage('Please log in to access Class Exchange.');
                setLoading(false);
                return;
            }

            const loggedInUser = JSON.parse(savedUser);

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

    useEffect(() => {
        if (user) {
            getTeachers();
            getRequests();
        }
    }, [user]);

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

    const handleChange = e => {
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

    const handleSubmit = async e => {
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

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    const receivedRequests = requests.filter(
        request =>
            String(request.exchangeTeacherId?._id) === String(user?.id)
    );

    const sentRequests = requests.filter(
        request =>
            String(request.teacherId?._id) === String(user?.id)
    );

    const pendingRequests = requests.filter(
        request => request.status === 'Pending'
    );

    return (
        <div className="dashboard-layout teacher-class-exchange-page">

            <aside className="sidebar">
                <div className="brand">
                    <span className="brand-icon">T</span>
                    <span>TeachBridge</span>
                </div>

                <p className="menu-heading">TEACHER MENU</p>

                <div className="sidebar-menu">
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

                    <button
                        className="menu-item"
                        onClick={() => navigate('/teacher-calendar')}
                    >
                        Calendar & Holidays
                    </button>

                    <button className="menu-item active">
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
                </div>

                <div className="sidebar-bottom">
                    <button className="logout-button" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </aside>

            <main className="dashboard-main">

                <div className="dashboard-header">
                    <div>
                        <h1>Class Exchange</h1>
                        <p>Manage your class exchange requests</p>
                    </div>

                    {user && (
                        <div className="user-info">
                            <div>
                                <strong>{user.fullName}</strong>
                                <p>Teacher</p>
                            </div>
                        </div>
                    )}
                </div>

                {!user ? (
                    <div className="student-attendance-message">
                        {loading ? 'Loading Class Exchange...' : message}
                        {!loading && (
                            <button
                                className="primary-btn"
                                onClick={() => navigate('/login')}
                                style={{ marginLeft: '15px' }}
                            >
                                Go to Login
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="welcome-banner">
                            <h2>Class Exchange Management</h2>
                            <p>
                                Request another teacher to handle your class
                                or respond to class exchange requests.
                            </p>
                        </div>

                        <div className="dashboard-section">
                            <h2 className="section-title">Request Overview</h2>

                            <div className="stats-grid">
                                <div className="stat-card">
                                    <h3>Total Requests</h3>
                                    <h2>{requests.length}</h2>
                                    <p>All exchange requests</p>
                                </div>

                                <div className="stat-card">
                                    <h3>Sent Requests</h3>
                                    <h2>{sentRequests.length}</h2>
                                    <p>Requests you have sent</p>
                                </div>

                                <div className="stat-card">
                                    <h3>Received Requests</h3>
                                    <h2>{receivedRequests.length}</h2>
                                    <p>Requests sent to you</p>
                                </div>

                                <div className="stat-card">
                                    <h3>Pending Requests</h3>
                                    <h2>{pendingRequests.length}</h2>
                                    <p>Waiting for a response</p>
                                </div>
                            </div>
                        </div>

                        <div className="dashboard-section">
                            <h2 className="section-title">
                                Send Class Exchange Request
                            </h2>

                            <div className="class-exchange-card">
                                <div className="class-exchange-card-heading">
                                    <h3>Request Another Teacher</h3>
                                    <p>
                                        Fill in the class details and choose
                                        the teacher you want to exchange with.
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit}>
                                    <div className="class-exchange-form-grid">

                                        <div className="class-exchange-field class-exchange-full">
                                            <label>Select Teacher</label>
                                            <select
                                                name="exchangeTeacherId"
                                                value={form.exchangeTeacherId}
                                                onChange={handleChange}
                                                required
                                            >
                                                <option value="">
                                                    Select Teacher
                                                </option>

                                                {teachers.map(teacher => (
                                                    <option
                                                        key={teacher._id}
                                                        value={teacher._id}
                                                    >
                                                        {teacher.fullName} ({teacher.email})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="class-exchange-field">
                                            <label>Date</label>
                                            <input
                                                type="date"
                                                name="date"
                                                value={form.date}
                                                min={new Date().toLocaleDateString(
                                                    'en-CA',
                                                    { timeZone: 'Asia/Kolkata' }
                                                )}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>

                                        <div className="class-exchange-field">
                                            <label>Day</label>
                                            <input
                                                type="text"
                                                value={form.day}
                                                readOnly
                                                placeholder="Automatically selected"
                                            />
                                        </div>

                                        <div className="class-exchange-field">
                                            <label>Start Time</label>
                                            <input
                                                type="time"
                                                name="startTime"
                                                value={form.startTime}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>

                                        <div className="class-exchange-field">
                                            <label>End Time</label>
                                            <input
                                                type="time"
                                                name="endTime"
                                                value={form.endTime}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>

                                        <div className="class-exchange-field">
                                            <label>Subject</label>
                                            <input
                                                type="text"
                                                name="subject"
                                                value={form.subject}
                                                onChange={handleChange}
                                                placeholder="Enter subject"
                                                required
                                            />
                                        </div>

                                        <div className="class-exchange-field">
                                            <label>Class</label>
                                            <input
                                                type="text"
                                                name="className"
                                                value={form.className}
                                                onChange={handleChange}
                                                placeholder="Example: 5A"
                                                required
                                            />
                                        </div>

                                        <div className="class-exchange-field class-exchange-full">
                                            <label>Reason for Exchange</label>
                                            <textarea
                                                name="reason"
                                                value={form.reason}
                                                onChange={handleChange}
                                                placeholder="Explain why you need a class exchange..."
                                                rows="4"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="class-exchange-submit">
                                        <button
                                            type="submit"
                                            className="primary-btn"
                                        >
                                            Send Request
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>

                        {message && (
                            <div className="student-attendance-message">
                                {message}
                            </div>
                        )}

                        <div className="dashboard-section">
                            <h2 className="section-title">
                                Class Exchange Requests
                            </h2>

                            {loading ? (
                                <div className="class-exchange-empty">
                                    Loading your requests...
                                </div>
                            ) : requests.length === 0 ? (
                                <div className="class-exchange-empty">
                                    <h3>No Requests Yet</h3>
                                    <p>
                                        Your sent and received class exchange
                                        requests will appear here.
                                    </p>
                                </div>
                            ) : (
                                <div className="class-exchange-request-grid">
                                    {requests.map(request => {
                                        const isReceived =
                                            String(request.exchangeTeacherId?._id) ===
                                            String(user.id);

                                        return (
                                            <div
                                                className="class-exchange-request-card"
                                                key={request._id}
                                            >
                                                <div className="class-exchange-request-top">
                                                    <div>
                                                        <span className="class-exchange-subject-label">
                                                            SUBJECT
                                                        </span>
                                                        <h3>{request.subject}</h3>
                                                        <p>
                                                            Class {request.className}
                                                        </p>
                                                    </div>

                                                    <span
                                                        className={`class-exchange-status ${
                                                            request.status === 'Accepted'
                                                                ? 'accepted'
                                                                : request.status === 'Rejected'
                                                                    ? 'rejected'
                                                                    : 'pending'
                                                        }`}
                                                    >
                                                        {request.status}
                                                    </span>
                                                </div>

                                                <div className="class-exchange-details">
                                                    <div>
                                                        <span>Date</span>
                                                        <strong>{request.date}</strong>
                                                    </div>

                                                    <div>
                                                        <span>Day</span>
                                                        <strong>{request.day}</strong>
                                                    </div>

                                                    <div>
                                                        <span>Time</span>
                                                        <strong>
                                                            {request.startTime} - {request.endTime}
                                                        </strong>
                                                    </div>

                                                    <div>
                                                        <span>Request Type</span>
                                                        <strong>
                                                            {isReceived ? 'Received' : 'Sent'}
                                                        </strong>
                                                    </div>

                                                    <div>
                                                        <span>From</span>
                                                        <strong>
                                                            {request.teacherId?.fullName || 'Unknown'}
                                                        </strong>
                                                    </div>

                                                    <div>
                                                        <span>To</span>
                                                        <strong>
                                                            {request.exchangeTeacherId?.fullName || 'Unknown'}
                                                        </strong>
                                                    </div>
                                                </div>

                                                <div className="class-exchange-reason">
                                                    <span>Reason</span>
                                                    <p>{request.reason}</p>
                                                </div>

                                                {isReceived &&
                                                    request.status === 'Pending' && (
                                                        <div className="class-exchange-actions">
                                                            <button
                                                                type="button"
                                                                className="class-exchange-accept"
                                                                onClick={() =>
                                                                    handleResponse(
                                                                        request._id,
                                                                        'Accepted'
                                                                    )
                                                                }
                                                            >
                                                                Accept
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="class-exchange-reject"
                                                                onClick={() =>
                                                                    handleResponse(
                                                                        request._id,
                                                                        'Rejected'
                                                                    )
                                                                }
                                                            >
                                                                Reject
                                                            </button>
                                                        </div>
                                                    )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </>
                )}

            </main>
        </div>
    );
}

export default TeacherClassExchange;
