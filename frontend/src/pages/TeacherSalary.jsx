
import '../App.css';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function TeacherSalary() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [salaries, setSalaries] = useState([]);
    const [message, setMessage] = useState('Loading salary details...');

    useEffect(() => {
        const loggedInUser = JSON.parse(localStorage.getItem('user'));

        if (!loggedInUser || !loggedInUser.id ||
            String(loggedInUser.role).toLowerCase() !== 'teacher') {
            navigate('/login');
            return;
        }

        setUser(loggedInUser);
        fetchSalary(loggedInUser.id);
    }, [navigate]);

    const fetchSalary = async (teacherId) => {
        try {
            const response = await fetch(
                `http://localhost:5000/api/salary/${teacherId}`
            );

            const data = await response.json();

            if (response.ok) {
                setSalaries(data.salaries || []);

                if (!data.salaries || data.salaries.length === 0) {
                    setMessage('No salary records available yet.');
                } else {
                    setMessage('');
                }
            } else {
                setMessage(data.message || 'Unable to load salary details.');
            }
        } catch (error) {
            setMessage('Unable to connect to server.');
        }
    };

    const logout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    if (!user) {
        return <p>Loading...</p>;
    }

    const totalPaid = salaries
        .filter(item => item.paymentStatus === 'Paid')
        .reduce((total, item) => total + item.netSalary, 0);

    const totalPending = salaries
        .filter(item => item.paymentStatus === 'Pending')
        .reduce((total, item) => total + item.netSalary, 0);

    return (
        <div className="dashboard-layout">

            <aside className="sidebar">
                <h2 className="brand">TeachBridge</h2>

                <p className="menu-heading">TEACHER MENU</p>

                <div className="sidebar-menu">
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

                    <button className="menu-item"
                        onClick={() => navigate('/teacher-class-exchange')}>
                        Class Exchange
                    </button>

                    <button className="menu-item active">
                        My Salary
                    </button>

                    <button className="menu-item"
                        onClick={() => navigate('/student-marks')}>
                        Student Marks
                    </button>
                </div>

                <button className="menu-item" onClick={logout}>
                    Logout
                </button>
            </aside>

            <main className="dashboard-main">

                <h1>My Salary</h1>
                <p>Welcome, {user.fullName}</p>

                <div className="stats-container">
                    <div className="stat-card">
                        <h3>Total Paid</h3>
                        <h2>₹{totalPaid.toLocaleString('en-IN')}</h2>
                    </div>

                    <div className="stat-card">
                        <h3>Pending Salary</h3>
                        <h2>₹{totalPending.toLocaleString('en-IN')}</h2>
                    </div>

                    <div className="stat-card">
                        <h3>Salary Records</h3>
                        <h2>{salaries.length}</h2>
                    </div>
                </div>

                <h2>Salary History</h2>

                {message && <p>{message}</p>}

                {salaries.length > 0 && (
                    <div className="stat-card">
                        <table>
                            <thead>
                                <tr>
                                    <th>Month</th>
                                    <th>Year</th>
                                    <th>Basic Salary</th>
                                    <th>Allowances</th>
                                    <th>Deductions</th>
                                    <th>Session Payment</th>
                                    <th>Net Salary</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {salaries.map((salary) => (
                                    <tr key={salary._id}>
                                        <td>{salary.month}</td>
                                        <td>{salary.year}</td>
                                        <td>₹{salary.basicSalary}</td>
                                        <td>₹{salary.allowances}</td>
                                        <td>
                                            ₹{salary.attendanceDeduction +
                                                salary.otherDeductions}
                                        </td>
                                        <td>₹{salary.sessionPayment}</td>
                                        <td>₹{salary.netSalary}</td>
                                        <td>{salary.paymentStatus}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <button onClick={() => navigate('/teacher-dashboard')}>
                    Back to Dashboard
                </button>

            </main>
        </div>
    );
}

export default TeacherSalary;
