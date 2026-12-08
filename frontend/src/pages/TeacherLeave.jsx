
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function TeacherLeave() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem('user'));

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
                    style={{
                        padding: '10px 16px',
                        border: 'none',
                        background: '#dbeafe',
                        color: '#1d4ed8',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        marginBottom: '20px'
                    }}
                >
                    ← Back to Dashboard
                </button>

                <h1 style={{ color: '#172554' }}>
                    Apply for Leave
                </h1>

                <p style={{ color: '#64748b' }}>
                    Submit your leave application and track its status.
                </p>

                <section style={{
                    background: 'white',
                    padding: '25px',
                    borderRadius: '12px',
                    marginTop: '25px',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
                }}>

                    <h2>Leave Application Form</h2>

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

                        <label>From Date</label>

                        <input
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                            required
                            style={inputStyle}
                        />

                        <label>To Date</label>

                        <input
                            type="date"
                            value={toDate}
                            min={fromDate || undefined}
                            onChange={(e) => setToDate(e.target.value)}
                            required
                            style={inputStyle}
                        />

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
                                cursor: 'pointer',
                                marginTop: '10px'
                            }}
                        >
                            {loading ? 'Submitting...' : 'Submit Application'}
                        </button>

                    </form>
                </section>

                <section style={{
                    background: 'white',
                    padding: '25px',
                    borderRadius: '12px',
                    marginTop: '25px',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
                }}>

                    <h2>My Leave Applications</h2>

                    {leaves.length === 0 ? (
                        <p style={{ color: '#64748b' }}>
                            No leave applications found.
                        </p>
                    ) : (

                        <div style={{ overflowX: 'auto' }}>
                            <table style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                marginTop: '15px'
                            }}>
                                <thead>
                                    <tr style={{ background: '#eff6ff' }}>
                                        <th style={cellStyle}>Leave Type</th>
                                        <th style={cellStyle}>From</th>
                                        <th style={cellStyle}>To</th>
                                        <th style={cellStyle}>Reason</th>
                                        <th style={cellStyle}>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {leaves.map((leave) => (
                                        <tr key={leave._id}>
                                            <td style={cellStyle}>
                                                {leave.leaveType}
                                            </td>

                                            <td style={cellStyle}>
                                                {leave.fromDate}
                                            </td>

                                            <td style={cellStyle}>
                                                {leave.toDate}
                                            </td>

                                            <td style={cellStyle}>
                                                {leave.reason}
                                            </td>

                                            <td style={cellStyle}>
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
    fontSize: '14px'
};

const cellStyle = {
    padding: '12px',
    borderBottom: '1px solid #e2e8f0',
    textAlign: 'left'
};

export default TeacherLeave;
