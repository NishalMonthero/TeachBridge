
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
            student => student.rollNo.toLowerCase() === rollNo.trim().toLowerCase()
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

    const removeStudent = (index) => {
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
        return <p>Loading...</p>;
    }

    const presentCount = students.filter(
        student => student.status === 'Present'
    ).length;

    const absentCount = students.filter(
        student => student.status === 'Absent'
    ).length;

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

                    <button className="menu-item active">
                        Student Attendance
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

                    <button className="menu-item"
                        onClick={() => navigate('/teacher-salary')}>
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

                <h1>Student Attendance</h1>
                <p>Welcome, {user.fullName}</p>

                <div className="stat-card">
                    <h2>Class Details</h2>

                    <label>Class</label>
                    <input
                        type="text"
                        placeholder="Example: 8th A"
                        value={className}
                        onChange={e => setClassName(e.target.value)}
                    />

                    <label>Subject</label>
                    <input
                        type="text"
                        placeholder="Example: Mathematics"
                        value={subject}
                        onChange={e => setSubject(e.target.value)}
                    />

                    <label>Date</label>
                    <input
                        type="date"
                        value={date}
                        onChange={e => setDate(e.target.value)}
                    />
                </div>

                <div className="stat-card">
                    <h2>Add Students</h2>

                    <input
                        type="text"
                        placeholder="Student Name"
                        value={studentName}
                        onChange={e => setStudentName(e.target.value)}
                    />

                    <input
                        type="text"
                        placeholder="Roll Number"
                        value={rollNo}
                        onChange={e => setRollNo(e.target.value)}
                    />

                    <button onClick={addStudent}>
                        Add Student
                    </button>
                </div>

                <div className="stat-card">
                    <h2>Mark Attendance</h2>

                    <p>Total Students: {students.length}</p>
                    <p>Present: {presentCount}</p>
                    <p>Absent: {absentCount}</p>

                    {students.length === 0 ? (
                        <p>No students added yet.</p>
                    ) : (
                        <table>
                            <thead>
                                <tr>
                                    <th>Roll No</th>
                                    <th>Student Name</th>
                                    <th>Status</th>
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
                                                value={student.status}
                                                onChange={e =>
                                                    updateStatus(index, e.target.value)
                                                }
                                            >
                                                <option value="Present">Present</option>
                                                <option value="Absent">Absent</option>
                                            </select>
                                        </td>

                                        <td>
                                            <button onClick={() => removeStudent(index)}>
                                                Remove
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    <button onClick={saveAttendance}>
                        Save Attendance
                    </button>
                </div>

                {message && <p>{message}</p>}

                <div className="stat-card">
                    <h2>Previous Attendance</h2>

                    <button onClick={fetchAttendance}>
                        View Attendance History
                    </button>

                    {savedAttendance.map(record => (
                        <div key={record._id}>
                            <h3>{record.className} - {record.subject}</h3>
                            <p>Date: {record.date}</p>

                            <table>
                                <thead>
                                    <tr>
                                        <th>Roll No</th>
                                        <th>Student Name</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {record.students.map(student => (
                                        <tr key={student.rollNo}>
                                            <td>{student.rollNo}</td>
                                            <td>{student.studentName}</td>
                                            <td>{student.status}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ))}
                </div>

                <button onClick={() => navigate('/teacher-dashboard')}>
                    Back to Dashboard
                </button>

            </main>
        </div>
    );
}

export default StudentAttendance;
