
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';

function StudentMarks() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        studentName: '',
        usn: '',
        className: '',
        subject: '',
        examType: 'Internal 1',
        marksObtained: '',
        maxMarks: '50'
    });

    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const [search, setSearch] = useState({
        className: '',
        subject: '',
        examType: ''
    });

    const [marksList, setMarksList] = useState([]);

    const user = JSON.parse(localStorage.getItem('user') || 'null');

    function handleChange(e) {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage('');

        if (Number(formData.marksObtained) > Number(formData.maxMarks)) {
            setMessage('Obtained marks cannot exceed maximum marks.');
            return;
        }

        if (Number(formData.marksObtained) < 0 || Number(formData.maxMarks) <= 0) {
            setMessage('Please enter valid marks.');
            return;
        }

        try {
            setLoading(true);

            const response = await fetch('http://localhost:5000/api/marks', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ...formData,
                    marksObtained: Number(formData.marksObtained),
                    maxMarks: Number(formData.maxMarks),
                    enteredBy: user?.id
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to save marks');
            }

            setMessage('Student marks saved successfully!');

            setFormData({
                studentName: '',
                usn: '',
                className: '',
                subject: '',
                examType: 'Internal 1',
                marksObtained: '',
                maxMarks: '50'
            });

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    async function fetchMarks(e) {
        if (e) e.preventDefault();

        setMessage('');

        try {
            const params = new URLSearchParams();

            Object.entries(search).forEach(([key, value]) => {
                if (value.trim()) {
                    params.append(key, value.trim());
                }
            });

            const response = await fetch(
                `http://localhost:5000/api/marks?${params.toString()}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to fetch marks');
            }

            setMarksList(data.marks || []);

        } catch (error) {
            setMessage(error.message);
        }
    }

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    const inputStyle = {
        width: '100%',
        padding: '11px',
        border: '1px solid #d1d5db',
        borderRadius: '8px',
        fontSize: '14px',
        boxSizing: 'border-box',
        background: 'white'
    };

    const labelStyle = {
        display: 'block',
        marginBottom: '7px',
        fontWeight: '600',
        color: '#374151'
    };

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

                    <button
                        className="menu-item"
                        onClick={() => navigate('/teacher-calendar')}
                    >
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

                    <button className="menu-item active">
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
                        <h2>Student Marks</h2>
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
                    <h2>Student Marks Management</h2>
                    <p>
                        Enter, save and view student examination marks.
                    </p>
                </div>

                {/* ADD MARKS */}
                <section className="dashboard-section">

                    <div className="section-heading">
                        <div>
                            <h2>Add Student Marks</h2>
                            <p>Enter the examination details and marks.</p>
                        </div>
                    </div>

                    <div className="stat-card" style={{ padding: '25px' }}>

                        <form onSubmit={handleSubmit}>

                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                                gap: '18px'
                            }}>

                                <div>
                                    <label style={labelStyle}>Student Name</label>
                                    <input
                                        style={inputStyle}
                                        name="studentName"
                                        value={formData.studentName}
                                        onChange={handleChange}
                                        placeholder="Enter student name"
                                        required
                                    />
                                </div>

                                <div>
                                    <label style={labelStyle}>USN</label>
                                    <input
                                        style={inputStyle}
                                        name="usn"
                                        value={formData.usn}
                                        onChange={handleChange}
                                        placeholder="Enter USN"
                                        required
                                    />
                                </div>

                                <div>
                                    <label style={labelStyle}>Class</label>
                                    <input
                                        style={inputStyle}
                                        name="className"
                                        value={formData.className}
                                        onChange={handleChange}
                                        placeholder="Example: 5A"
                                        required
                                    />
                                </div>

                                <div>
                                    <label style={labelStyle}>Subject</label>
                                    <input
                                        style={inputStyle}
                                        name="subject"
                                        value={formData.subject}
                                        onChange={handleChange}
                                        placeholder="Enter subject"
                                        required
                                    />
                                </div>

                                <div>
                                    <label style={labelStyle}>Exam Type</label>
                                    <select
                                        style={inputStyle}
                                        name="examType"
                                        value={formData.examType}
                                        onChange={handleChange}
                                    >
                                        <option>Internal 1</option>
                                        <option>Internal 2</option>
                                        <option>Internal 3</option>
                                        <option>Semester Exam</option>
                                    </select>
                                </div>

                                <div>
                                    <label style={labelStyle}>Maximum Marks</label>
                                    <input
                                        style={inputStyle}
                                        type="number"
                                        name="maxMarks"
                                        min="1"
                                        value={formData.maxMarks}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div>
                                    <label style={labelStyle}>Marks Obtained</label>
                                    <input
                                        style={inputStyle}
                                        type="number"
                                        name="marksObtained"
                                        min="0"
                                        max={formData.maxMarks}
                                        value={formData.marksObtained}
                                        onChange={handleChange}
                                        placeholder="Enter marks"
                                        required
                                    />
                                </div>

                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    marginTop: '22px',
                                    padding: '12px 25px',
                                    background: '#0f766e',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    fontWeight: 'bold',
                                    opacity: loading ? 0.7 : 1
                                }}
                            >
                                {loading ? 'Saving...' : 'Save Marks'}
                            </button>

                        </form>

                        {message && (
                            <p style={{ marginTop: '15px', color: '#0f766e' }}>
                                {message}
                            </p>
                        )}

                    </div>

                </section>

                {/* VIEW MARKS */}
                <section className="dashboard-section">

                    <div className="section-heading">
                        <div>
                            <h2>View Student Marks</h2>
                            <p>Search marks using class, subject or exam type.</p>
                        </div>
                    </div>

                    <div className="stat-card" style={{ padding: '25px' }}>

                        <form
                            onSubmit={fetchMarks}
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                                gap: '12px',
                                marginBottom: '20px'
                            }}
                        >

                            <input
                                style={inputStyle}
                                placeholder="Filter by class"
                                value={search.className}
                                onChange={(e) => setSearch({
                                    ...search,
                                    className: e.target.value
                                })}
                            />

                            <input
                                style={inputStyle}
                                placeholder="Filter by subject"
                                value={search.subject}
                                onChange={(e) => setSearch({
                                    ...search,
                                    subject: e.target.value
                                })}
                            />

                            <select
                                style={inputStyle}
                                value={search.examType}
                                onChange={(e) => setSearch({
                                    ...search,
                                    examType: e.target.value
                                })}
                            >
                                <option value="">All Exams</option>
                                <option>Internal 1</option>
                                <option>Internal 2</option>
                                <option>Internal 3</option>
                                <option>Semester Exam</option>
                            </select>

                            <button
                                type="submit"
                                style={{
                                    padding: '11px',
                                    background: '#172554',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                Search Marks
                            </button>

                        </form>

                        <div className="table-responsive">

                            <table className="attendance-table">

                                <thead>
                                    <tr>
                                        {[
                                            'Student',
                                            'USN',
                                            'Class',
                                            'Subject',
                                            'Exam',
                                            'Marks'
                                        ].map(heading => (
                                            <th key={heading}>
                                                {heading}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody>

                                    {marksList.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan="6"
                                                style={{
                                                    padding: '20px',
                                                    textAlign: 'center',
                                                    color: '#64748b'
                                                }}
                                            >
                                                No marks found. Search to view saved marks.
                                            </td>
                                        </tr>
                                    ) : (
                                        marksList.map((item) => (
                                            <tr key={item._id}>
                                                <td>{item.studentName}</td>
                                                <td>{item.usn}</td>
                                                <td>{item.className}</td>
                                                <td>{item.subject}</td>
                                                <td>{item.examType}</td>
                                                <td>
                                                    {item.marksObtained} / {item.maxMarks}
                                                </td>
                                            </tr>
                                        ))
                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                </section>

            </main>

        </div>
    );
}

export default StudentMarks;
