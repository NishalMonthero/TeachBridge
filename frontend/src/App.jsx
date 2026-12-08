
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

import TeacherDashboard from './pages/TeacherDashboard.jsx';
import HODDashboard from './pages/HODDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

import HODAttendance from './pages/HODAttendance.jsx';
import HODTimetable from './pages/HODTimetable.jsx';
import HODLeaves from './pages/HODLeaves.jsx';
import HODAvailability from './pages/HODAvailability.jsx';
import HODProfile from './pages/HODProfile.jsx';

import StudentMarks from './pages/StudentMarks.jsx';

import TeacherTimetable from './pages/TeacherTimetable.jsx';
import TeacherLeave from './pages/TeacherLeave.jsx';
import TeacherCalendar from './pages/TeacherCalendar.jsx';
import TeacherClassExchange from './pages/TeacherClassExchange.jsx';
import TeacherSalary from './pages/TeacherSalary.jsx';
import StudentAttendance from './pages/StudentAttendance.jsx';
import TeacherProfile from './pages/TeacherProfile.jsx';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />

                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Teacher Routes */}
                <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
                <Route path="/teacher-timetable" element={<TeacherTimetable />} />
                <Route path="/teacher-leave" element={<TeacherLeave />} />
                <Route path="/teacher-calendar" element={<TeacherCalendar />} />
                <Route path="/teacher-class-exchange" element={<TeacherClassExchange />} />
                <Route path="/teacher-salary" element={<TeacherSalary />} />
                <Route path="/student-marks" element={<StudentMarks />} />
                <Route path="/student-attendance" element={<StudentAttendance />} />
                <Route path="/teacher-profile" element={<TeacherProfile />} />

                {/* HOD Routes */}
                <Route path="/hod-dashboard" element={<HODDashboard />} />
                <Route path="/hod-attendance" element={<HODAttendance />} />
                <Route path="/hod-timetable" element={<HODTimetable />} />
                <Route path="/hod-leaves" element={<HODLeaves />} />
                <Route path="/hod-availability" element={<HODAvailability />} />
                <Route path="/hod-profile" element={<HODProfile />} />

                {/* Admin Routes */}
                <Route path="/admin-dashboard" element={<AdminDashboard />} />

                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
