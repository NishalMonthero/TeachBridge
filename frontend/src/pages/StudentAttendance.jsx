
import '../App.css';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function StudentAttendance() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [className, setClassName] = useState('');
    const [subject, setSubject] = useState('');
    const [date, setDate] = useState(
        new Date().toISOString().split('T')[0]
    );

    const [students, setStudents] = useState([]);
    const [studentName, setStudentName] = useState('');
    const [rollNo, setRollNo] = useState('');
    const [message, setMessage] = useState('');
    const [savedAttendance, setSavedAttendance] = useState([]);

    useEffect(() => {
        const loggedInUser = JSON.parse(localStorage.getItem('user'));

        if (
            !loggedInUser ||
            !loggedInUser.id ||
            String(loggedInUser.role).toLowerCase() !== 'teacher'
        ) {
            navigate('/login');
            return;
        }

        setUser(loggedInUser);
    }, [navigate]);

    const addStudent = () => {
        if (!studentName.trim() || !rollNo.trim()) {
            setMessage('Please enter student name and roll number.');
            return;
        }

        const alreadyExists = students.some(
            student =>
                student.rollNo.toLowerCase() === rollNo.trim().toLowerCase()
        );

        if (alreadyExists) {
            setMessage('This roll number is already added.');
            return;
        }

        setStudents([
            ...students,
            {
                studentName: studentName.trim(),
                rollNo: rollNo.trim(),
                status: 'Present'
            }
        ]);

        setStudentName('');
        setRollNo('');
        setMessage('');
    };

    const updateStatus = (index, status) => {
        const updatedStudents = [...students];
        updatedStudents[index].status = status;
        setStudents(updatedStudents);
    };

    const removeStudent = index => {
        setStudents(students.filter((student, i) => i !== index));
    };

    const saveAttendance = async () => {
        if (!className.trim() || !subject.trim() || !date) {
            setMessage('Please enter class, subject and date.');
            return;
        }

        if (students.length === 0) {
            setMessage('Please add at least one student.');
            return;
        }

        try {
            const response = await fetch(
                'http://localhost:5000/api/student-attendance',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        teacherId: user.id,
                        className,
                        subject,
                        date,
                        students
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage('Student attendance saved successfully!');
                fetchAttendance();
            } else {
                setMessage(data.message || 'Unable to save attendance.');
            }
        } catch (error) {
            setMessage('Unable to connect to server.');
        }
    };

    const fetchAttendance = async () => {
        if (!className.trim() || !subject.trim()) {
            setMessage('Enter class and subject to view attendance.');
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/student-attendance?teacherId=${user.id}&className=${encodeURIComponent(className)}&subject=${encodeURIComponent(subject)}`
            );

            const data = await response.json();

            if (response.ok) {
                setSavedAttendance(data.attendance || []);
            } else {
                setMessage(data.message || 'Unable to fetch attendance.');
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
        return (
            <div className="dashboard-layout">
                <p style={{ padding: '30px' }}>Loading Student Attendance...</p>
            </div>
        );
    }

    const presentCount = students.filter(
        student => student.status === 'Present'
    ).length;

    const absentCount = students.filter(
        student => student.status === 'Absent'
    ).length;

    return (
        <div className="dashboard-layout student-attendance-page">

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

                    <button className="menu-item active">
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
                    <button className="logout-button" onClick={logout}>
                        Logout
                    </button>
                </div>
            </aside>

            <main className="dashboard-main">

                <div className="dashboard-header">
                    <div>
                        <h1>Student Attendance</h1>
                        <p>Manage and track your students' attendance</p>
                    </div>

                    <div className="user-info">
                        <div>
                            <strong>{user.fullName}</strong>
                            <p>Teacher</p>
                        </div>
                    </div>
                </div>

                <div className="welcome-banner">
                    <h2>Student Attendance Management</h2>
                    <p>
                        Welcome, {user.fullName}. Add students, mark their
                        attendance and view previous attendance records.
                    </p>
                </div>

                <div className="dashboard-section">
                    <h2 className="section-title">Attendance Overview</h2>

                    <div className="stats-grid">
                        <div className="stat-card">
                            <h3>Total Students</h3>
                            <h2>{students.length}</h2>
                            <p>Students added for this class</p>
                        </div>

                        <div className="stat-card">
                            <h3>Present</h3>
                            <h2>{presentCount}</h2>
                            <p>Students marked present</p>
                        </div>

                        <div className="stat-card">
                            <h3>Absent</h3>
                            <h2>{absentCount}</h2>
                            <p>Students marked absent</p>
                        </div>
                    </div>
                </div>

                <div className="dashboard-section">
                    <h2 className="section-title">Class Details</h2>

                    <div className="student-attendance-card">
                        <div className="student-attendance-form-grid">
                            <div>
                                <label>Class</label>
                                <input
                                    type="text"
                                    placeholder="Example: 8th A"
                                    value={className}
                                    onChange={e => setClassName(e.target.value)}
                                />
                            </div>

                            <div>
                                <label>Subject</label>
                                <input
                                    type="text"
                                    placeholder="Example: Mathematics"
                                    value={subject}
                                    onChange={e => setSubject(e.target.value)}
                                />
                            </div>

                            <div>
                                <label>Date</label>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={e => setDate(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="dashboard-section">
                    <h2 className="section-title">Add Students</h2>

                    <div className="student-attendance-card">
                        <div className="student-attendance-form-grid">
                            <div>
                                <label>Student Name</label>
                                <input
                                    type="text"
                                    placeholder="Enter student name"
                                    value={studentName}
                                    onChange={e => setStudentName(e.target.value)}
                                />
                            </div>

                            <div>
                                <label>Roll Number</label>
                                <input
                                    type="text"
                                    placeholder="Enter roll number"
                                    value={rollNo}
                                    onChange={e => setRollNo(e.target.value)}
                                />
                            </div>

                            <div className="student-attendance-add-button">
                                <button
                                    className="primary-btn"
                                    onClick={addStudent}
                                >
                                    + Add Student
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="dashboard-section">
                    <h2 className="section-title">Mark Attendance</h2>

                    <div className="student-attendance-card">
                        <div className="student-attendance-table-header">
                            <div>
                                <h3>Student List</h3>
                                <p>Update the attendance status of each student.</p>
                            </div>
                        </div>

                        {students.length === 0 ? (
                            <div className="student-attendance-empty">
                                <h3>No Students Added Yet</h3>
                                <p>
                                    Add students using the form above to start
                                    marking attendance.
                                </p>
                            </div>
                        ) : (
                            <div className="student-attendance-table-wrapper">
                                <table className="student-attendance-table">
                                    <thead>
                                        <tr>
                                            <th>Roll Number</th>
                                            <th>Student Name</th>
                                            <th>Attendance Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {students.map((student, index) => (
                                            <tr key={student.rollNo}>
                                                <td>{student.rollNo}</td>
                                                <td>{student.studentName}</td>

                                                <td>
                                                    <select
                                                        className="student-attendance-status-select"
                                                        value={student.status}
                                                        onChange={e =>
                                                            updateStatus(
                                                                index,
                                                                e.target.value
                                                            )
                                                        }
                                                    >
                                                        <option value="Present">
                                                            Present
                                                        </option>
                                                        <option value="Absent">
                                                            Absent
                                                        </option>
                                                    </select>
                                                </td>

                                                <td>
                                                    <button
                                                        className="student-attendance-remove"
                                                        onClick={() =>
                                                            removeStudent(index)
                                                        }
                                                    >
                                                        Remove
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <div className="student-attendance-save-area">
                            <button
                                className="primary-btn"
                                onClick={saveAttendance}
                                disabled={students.length === 0}
                            >
                                Save Attendance
                            </button>
                        </div>
                    </div>
                </div>

                {message && (
                    <div className="student-attendance-message">
                        {message}
                    </div>
                )}

                <div className="dashboard-section">
                    <h2 className="section-title">Previous Attendance</h2>

                    <div className="student-attendance-card">
                        <div className="student-attendance-history-header">
                            <div>
                                <h3>Attendance History</h3>
                                <p>
                                    View previously saved records for the
                                    selected class and subject.
                                </p>
                            </div>

                            <button
                                className="primary-btn"
                                onClick={fetchAttendance}
                            >
                                View History
                            </button>
                        </div>

                        {savedAttendance.length === 0 ? (
                            <div className="student-attendance-empty">
                                <p>
                                    No previous attendance records to display.
                                    Enter a class and subject, then click View
                                    History.
                                </p>
                            </div>
                        ) : (
                            savedAttendance.map(record => (
                                <div
                                    className="student-attendance-history-record"
                                    key={record._id}
                                >
                                    <div className="student-attendance-history-title">
                                        <h3>
                                            {record.className} - {record.subject}
                                        </h3>
                                        <span>{record.date}</span>
                                    </div>

                                    <div className="student-attendance-table-wrapper">
                                        <table className="student-attendance-table">
                                            <thead>
                                                <tr>
                                                    <th>Roll Number</th>
                                                    <th>Student Name</th>
                                                    <th>Status</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {record.students.map(student => (
                                                    <tr key={student.rollNo}>
                                                        <td>{student.rollNo}</td>
                                                        <td>{student.studentName}</td>
                                                        <td>
                                                            <span
                                                                className={
                                                                    student.status === 'Present'
                                                                        ? 'student-attendance-present'
                                                                        : 'student-attendance-absent'
                                                                }
                                                            >
                                                                {student.status}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="student-attendance-back">
                    <button
                        className="primary-btn"
                        onClick={() => navigate('/teacher-dashboard')}
                    >
                        Back to Dashboard
                    </button>
                </div>

            </main>
        </div>
    );
}

export default StudentAttendance;
