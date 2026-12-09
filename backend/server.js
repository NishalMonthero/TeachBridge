
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Attendance = require('./models/Attendance');
const Salary = require('./models/Salary');
const Marks = require('./models/Marks');
const Timetable = require('./models/Timetable');
const Leave = require('./models/Leave');
const ClassExchange = require('./models/ClassExchange');
const StudentAttendance = require('./models/StudentAttendance');

const app = express();

app.use(cors());
app.use(express.json({ limit: '3mb' }));

// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/TeachBridge')
    .then(() => console.log('MongoDB Connected Successfully!'))
    .catch(error => console.log('MongoDB Error:', error));

// Indian date
function getTodayDate() {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(new Date());
}

// Home route
app.get('/', (req, res) => {
    res.send('TeachBridge Backend is Running!');
});

// Registration
app.post('/api/register', async (req, res) => {
    try {
        const { fullName, email, password, role } = req.body;

        if (!fullName || !email || !password || !role) {
            return res.status(400).json({
                message: 'Please fill all fields'
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            fullName,
            email,
            password: hashedPassword,
            role
        });

        await newUser.save();

        res.status(201).json({
            message: 'Registration successful!'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Registration failed',
            error: error.message
        });
    }
});

// Login
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: 'User not found'
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                message: 'Incorrect password'
            });
        }

        res.status(200).json({
            message: 'Login successful!',
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: 'Login failed',
            error: error.message
        });
    }
});

// Get All Teachers
app.get('/api/teachers', async (req, res) => {
    try {
        const teachers = await User.find({
            role: 'teacher'
        }).select('fullName email');

        res.status(200).json({ teachers });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch teachers',
            error: error.message
        });
    }
});

// College Check-In
app.post('/api/attendance/checkin', async (req, res) => {
    try {
        const { userId } = req.body;
        const today = getTodayDate();

        if (!userId) {
            return res.status(400).json({
                message: 'User ID is required'
            });
        }

        const existingAttendance = await Attendance.findOne({
            userId,
            date: today
        });

        if (existingAttendance) {
            return res.status(400).json({
                message: 'Attendance already marked for today'
            });
        }

        const attendance = new Attendance({
            userId,
            date: today,
            checkIn: new Date()
        });

        await attendance.save();

        res.status(201).json({
            message: 'College check-in successful!',
            attendance
        });

    } catch (error) {
        res.status(500).json({
            message: 'Check-in failed',
            error: error.message
        });
    }
});

// College Check-Out
app.put('/api/attendance/checkout', async (req, res) => {
    try {
        const { userId } = req.body;
        const today = getTodayDate();

        const attendance = await Attendance.findOne({
            userId,
            date: today
        });

        if (!attendance) {
            return res.status(400).json({
                message: 'Please check in first'
            });
        }

        if (attendance.checkOut) {
            return res.status(400).json({
                message: 'Already checked out'
            });
        }

        attendance.checkOut = new Date();
        await attendance.save();

        res.status(200).json({
            message: 'College check-out successful!',
            attendance
        });

    } catch (error) {
        res.status(500).json({
            message: 'Check-out failed',
            error: error.message
        });
    }
});

// Get Individual Attendance
app.get('/api/attendance/:userId/:date', async (req, res) => {
    try {
        const attendance = await Attendance.findOne({
            userId: req.params.userId,
            date: req.params.date
        });

        res.status(200).json({
            attendance: attendance || null
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch attendance',
            error: error.message
        });
    }
});

// HOD: Get All Teachers' Attendance
app.get('/api/hod/attendance', async (req, res) => {
    try {
        const today = getTodayDate();

        const teachers = await User.find({
            role: 'teacher'
        }).select('fullName email');

        const attendanceRecords = await Attendance.find({
            date: today
        });

        const result = teachers.map(teacher => {
            const record = attendanceRecords.find(
                item => item.userId.toString() === teacher._id.toString()
            );

            return {
                teacherName: teacher.fullName,
                email: teacher.email,
                checkIn: record ? record.checkIn : null,
                checkOut: record ? record.checkOut : null,
                status: !record
                    ? 'Not Checked In'
                    : record.checkOut
                        ? 'Checked Out'
                        : 'Present'
            };
        });

        res.status(200).json({
            date: today,
            attendance: result
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch teachers attendance',
            error: error.message
        });
    }
});

// HOD: GET ALL TEACHERS' TIMETABLES
app.get('/api/hod/timetable', async (req, res) => {
    try {
        const timetable = await Timetable.find()
            .populate('teacherId', 'fullName email');

        const days = [
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
            'Saturday',
            'Sunday'
        ];

        timetable.sort((a, b) => {
            const dayDifference =
                days.indexOf(a.day) - days.indexOf(b.day);

            if (dayDifference !== 0) {
                return dayDifference;
            }

            return a.startTime.localeCompare(b.startTime);
        });

        res.status(200).json({ timetable });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch teachers timetable',
            error: error.message
        });
    }
});

// HOD: ADD TEACHER TIMETABLE
app.post('/api/hod/timetable', async (req, res) => {
    try {
        const {
            teacherId,
            day,
            startTime,
            endTime,
            subject,
            className,
            room
        } = req.body;

        if (
            !teacherId ||
            !day ||
            !startTime ||
            !endTime ||
            !subject ||
            !className
        ) {
            return res.status(400).json({
                message: 'Please fill all required timetable fields'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(teacherId)) {
            return res.status(400).json({
                message: 'Invalid teacher ID'
            });
        }

        const validDays = [
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
            'Saturday',
            'Sunday'
        ];

        if (!validDays.includes(day)) {
            return res.status(400).json({
                message: 'Invalid day selected'
            });
        }

        if (
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime) ||
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime) ||
            startTime >= endTime
        ) {
            return res.status(400).json({
                message: 'Please enter valid class timings'
            });
        }

        const teacher = await User.findOne({
            _id: teacherId,
            role: 'teacher'
        });

        if (!teacher) {
            return res.status(404).json({
                message: 'Teacher not found'
            });
        }

        const newTimetable = new Timetable({
            teacherId,
            day,
            startTime,
            endTime,
            subject,
            className,
            room: room || ''
        });

        await newTimetable.save();

        const savedTimetable = await Timetable.findById(newTimetable._id)
            .populate('teacherId', 'fullName email');

        res.status(201).json({
            message: 'Timetable added successfully!',
            timetable: savedTimetable
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to add timetable',
            error: error.message
        });
    }
});

// HOD: UPDATE TEACHER TIMETABLE
app.put('/api/hod/timetable/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const {
            teacherId,
            day,
            startTime,
            endTime,
            subject,
            className,
            room
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid timetable ID'
            });
        }

        if (
            !teacherId ||
            !day ||
            !startTime ||
            !endTime ||
            !subject ||
            !className
        ) {
            return res.status(400).json({
                message: 'Please fill all required timetable fields'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(teacherId)) {
            return res.status(400).json({
                message: 'Invalid teacher ID'
            });
        }

        const validDays = [
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
            'Saturday',
            'Sunday'
        ];

        if (!validDays.includes(day)) {
            return res.status(400).json({
                message: 'Invalid day selected'
            });
        }

        if (
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime) ||
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime) ||
            startTime >= endTime
        ) {
            return res.status(400).json({
                message: 'Please enter valid class timings'
            });
        }

        const teacher = await User.findOne({
            _id: teacherId,
            role: 'teacher'
        });

        if (!teacher) {
            return res.status(404).json({
                message: 'Teacher not found'
            });
        }

        const updatedTimetable = await Timetable.findByIdAndUpdate(
            id,
            {
                teacherId,
                day,
                startTime,
                endTime,
                subject,
                className,
                room: room || ''
            },
            {
                new: true,
                runValidators: true
            }
        ).populate('teacherId', 'fullName email');

        if (!updatedTimetable) {
            return res.status(404).json({
                message: 'Timetable not found'
            });
        }

        res.status(200).json({
            message: 'Timetable updated successfully!',
            timetable: updatedTimetable
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to update timetable',
            error: error.message
        });
    }
});

// HOD: DELETE TEACHER TIMETABLE
app.delete('/api/hod/timetable/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid timetable ID'
            });
        }

        const deletedTimetable = await Timetable.findByIdAndDelete(id);

        if (!deletedTimetable) {
            return res.status(404).json({
                message: 'Timetable not found'
            });
        }

        res.status(200).json({
            message: 'Timetable deleted successfully!'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to delete timetable',
            error: error.message
        });
    }
});

// Add Student Marks
app.post('/api/marks', async (req, res) => {
    try {
        const {
            studentName,
            usn,
            className,
            subject,
            examType,
            marksObtained,
            maxMarks,
            enteredBy
        } = req.body;

        if (
            !studentName || !usn || !className ||
            !subject || !examType ||
            marksObtained === undefined ||
            maxMarks === undefined
        ) {
            return res.status(400).json({
                message: 'Please fill all required fields'
            });
        }

        if (
            Number(marksObtained) < 0 ||
            Number(maxMarks) <= 0 ||
            Number(marksObtained) > Number(maxMarks)
        ) {
            return res.status(400).json({
                message: 'Please enter valid marks'
            });
        }

        const newMarks = new Marks({
            studentName,
            usn,
            className,
            subject,
            examType,
            marksObtained,
            maxMarks,
            enteredBy: enteredBy || undefined
        });

        await newMarks.save();

        res.status(201).json({
            message: 'Student marks saved successfully!',
            marks: newMarks
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to save marks',
            error: error.message
        });
    }
});

// Get Student Marks
app.get('/api/marks', async (req, res) => {
    try {
        const { className, subject, examType } = req.query;

        const filter = {};

        if (className) filter.className = className;
        if (subject) filter.subject = subject;
        if (examType) filter.examType = examType;

        const marks = await Marks.find(filter)
            .sort({ studentName: 1 });

        res.status(200).json({ marks });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch marks',
            error: error.message
        });
    }
});

// Get Teacher Timetable
app.get('/api/timetable/:teacherId', async (req, res) => {
    try {
        const { teacherId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(teacherId)) {
            return res.status(400).json({
                message: 'Invalid teacher ID'
            });
        }

        const timetable = await Timetable.find({ teacherId });

        const days = [
            'Monday', 'Tuesday', 'Wednesday',
            'Thursday', 'Friday', 'Saturday', 'Sunday'
        ];

        timetable.sort((a, b) => {
            const dayDifference =
                days.indexOf(a.day) - days.indexOf(b.day);

            if (dayDifference !== 0) {
                return dayDifference;
            }

            return a.startTime.localeCompare(b.startTime);
        });

        res.status(200).json({ timetable });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch timetable',
            error: error.message
        });
    }
});

// Apply for Leave
app.post('/api/leaves', async (req, res) => {
    try {
        const {
            teacherId,
            leaveType,
            fromDate,
            toDate,
            reason
        } = req.body;

        if (!teacherId || !leaveType || !fromDate || !toDate || !reason) {
            return res.status(400).json({
                message: 'Please fill all leave details'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(teacherId)) {
            return res.status(400).json({
                message: 'Invalid teacher ID'
            });
        }

        if (!['Casual', 'Sick', 'Personal'].includes(leaveType)) {
            return res.status(400).json({
                message: 'Invalid leave type'
            });
        }

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(fromDate) ||
            !/^\d{4}-\d{2}-\d{2}$/.test(toDate) ||
            !Number.isFinite(Date.parse(fromDate)) ||
            !Number.isFinite(Date.parse(toDate)) ||
            fromDate > toDate
        ) {
            return res.status(400).json({
                message: 'Please enter valid leave dates'
            });
        }

        const newLeave = new Leave({
            teacherId,
            leaveType,
            fromDate,
            toDate,
            reason
        });

        await newLeave.save();

        res.status(201).json({
            message: 'Leave application submitted successfully!',
            leave: newLeave
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to submit leave application',
            error: error.message
        });
    }
});

// Get Teacher Leave Applications
app.get('/api/leaves/:teacherId', async (req, res) => {
    try {
        const { teacherId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(teacherId)) {
            return res.status(400).json({
                message: 'Invalid teacher ID'
            });
        }

        const leaves = await Leave.find({ teacherId })
            .sort({ appliedAt: -1 });

        res.status(200).json({ leaves });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch leave applications',
            error: error.message
        });
    }
});

// HOD: GET ALL TEACHER LEAVE APPLICATIONS
app.get('/api/hod/leaves', async (req, res) => {
    try {
        const leaves = await Leave.find()
            .populate('teacherId', 'fullName email')
            .sort({ appliedAt: -1 });

        res.status(200).json({
            leaves
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch teacher leave applications',
            error: error.message
        });
    }
});

// HOD: APPROVE OR REJECT TEACHER LEAVE
app.put('/api/hod/leaves/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid leave application ID'
            });
        }

        if (!['Approved', 'Rejected'].includes(status)) {
            return res.status(400).json({
                message: 'Invalid leave status'
            });
        }

        const leave = await Leave.findById(id);

        if (!leave) {
            return res.status(404).json({
                message: 'Leave application not found'
            });
        }

        if (leave.status !== 'Pending') {
            return res.status(400).json({
                message: 'This leave application has already been processed'
            });
        }

        leave.status = status;

        await leave.save();

        await leave.populate('teacherId', 'fullName email');

        res.status(200).json({
            message: `Leave ${status.toLowerCase()} successfully`,
            leave
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to update leave status',
            error: error.message
        });
    }
});

// Submit Class Exchange Request
app.post('/api/class-exchanges', async (req, res) => {
    try {
        const {
            teacherId,
            exchangeTeacherId,
            date,
            day,
            startTime,
            endTime,
            subject,
            className,
            reason
        } = req.body;

        if (
            !teacherId || !exchangeTeacherId || !date ||
            !day || !startTime || !endTime ||
            !subject || !className || !reason
        ) {
            return res.status(400).json({
                message: 'Please fill all class exchange details'
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(teacherId) ||
            !mongoose.Types.ObjectId.isValid(exchangeTeacherId)
        ) {
            return res.status(400).json({
                message: 'Invalid teacher ID'
            });
        }

        if (teacherId === exchangeTeacherId) {
            return res.status(400).json({
                message: 'You cannot exchange a class with yourself'
            });
        }

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            !Number.isFinite(Date.parse(date)) ||
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime) ||
            !/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime) ||
            startTime >= endTime
        ) {
            return res.status(400).json({
                message: 'Please enter valid date and class timings'
            });
        }

        const requestingTeacher = await User.findOne({
            _id: teacherId,
            role: 'teacher'
        });

        const exchangeTeacher = await User.findOne({
            _id: exchangeTeacherId,
            role: 'teacher'
        });

        if (!requestingTeacher || !exchangeTeacher) {
            return res.status(404).json({
                message: 'One or both teachers could not be found'
            });
        }

        const newRequest = new ClassExchange({
            teacherId,
            exchangeTeacherId,
            date,
            day,
            startTime,
            endTime,
            subject,
            className,
            reason
        });

        await newRequest.save();

        res.status(201).json({
            message: 'Class exchange request submitted successfully!',
            classExchange: newRequest
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to submit class exchange request',
            error: error.message
        });
    }
});

// Get Sent and Received Class Exchange Requests
app.get('/api/class-exchanges/:teacherId', async (req, res) => {
    try {
        const { teacherId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(teacherId)) {
            return res.status(400).json({
                message: 'Invalid teacher ID'
            });
        }

        const classExchanges = await ClassExchange.find({
            $or: [
                { teacherId },
                { exchangeTeacherId: teacherId }
            ]
        })
            .populate('teacherId', 'fullName email')
            .populate('exchangeTeacherId', 'fullName email')
            .sort({ requestedAt: -1 });

        res.status(200).json({ classExchanges });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch class exchange requests',
            error: error.message
        });
    }
});

// Accept or Reject Class Exchange Request
app.put('/api/class-exchanges/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { teacherId, status } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid class exchange request ID'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(teacherId)) {
            return res.status(400).json({
                message: 'Invalid teacher ID'
            });
        }

        if (!['Accepted', 'Rejected'].includes(status)) {
            return res.status(400).json({
                message: 'Status must be Accepted or Rejected'
            });
        }

        const classExchange = await ClassExchange.findById(id);

        if (!classExchange) {
            return res.status(404).json({
                message: 'Class exchange request not found'
            });
        }

        if (classExchange.exchangeTeacherId.toString() !== teacherId) {
            return res.status(403).json({
                message: 'You are not allowed to respond to this request'
            });
        }

        if (classExchange.status !== 'Pending') {
            return res.status(400).json({
                message: 'This request has already been responded to'
            });
        }

        classExchange.status = status;
        await classExchange.save();

        res.status(200).json({
            message: `Class exchange request ${status.toLowerCase()} successfully!`,
            classExchange
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to update class exchange request',
            error: error.message
        });
    }
});

// GET salary details for a teacher
app.get('/api/salary/:teacherId', async (req, res) => {
    try {
        const { teacherId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(teacherId)) {
            return res.status(400).json({
                message: 'Invalid teacher ID'
            });
        }

        const salaries = await Salary.find({ teacherId })
            .sort({ year: -1, createdAt: -1 });

        res.status(200).json({ salaries });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch salary details',
            error: error.message
        });
    }
});

// Save Student Attendance
app.post('/api/student-attendance', async (req, res) => {
    try {
        const {
            teacherId,
            className,
            subject,
            date,
            students
        } = req.body;

        if (
            !teacherId ||
            !mongoose.Types.ObjectId.isValid(teacherId) ||
            !className ||
            !subject ||
            !date ||
            !Array.isArray(students) ||
            students.length === 0
        ) {
            return res.status(400).json({
                message: 'Please provide all attendance details'
            });
        }

        const validStudents = students.every(student =>
            student.studentName &&
            student.rollNo &&
            ['Present', 'Absent'].includes(student.status)
        );

        if (!validStudents) {
            return res.status(400).json({
                message: 'Invalid student attendance details'
            });
        }

        const teacher = await User.findOne({
            _id: teacherId,
            role: 'teacher'
        });

        if (!teacher) {
            return res.status(404).json({
                message: 'Teacher not found'
            });
        }

        const attendance = await StudentAttendance.findOneAndUpdate(
            {
                teacherId,
                className,
                subject,
                date
            },
            {
                $set: { students }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        res.status(200).json({
            message: 'Student attendance saved successfully',
            attendance
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to save student attendance',
            error: error.message
        });
    }
});

// Get Student Attendance
app.get('/api/student-attendance', async (req, res) => {
    try {
        const { teacherId, className, subject, date } = req.query;

        if (!teacherId || !mongoose.Types.ObjectId.isValid(teacherId)) {
            return res.status(400).json({
                message: 'Valid teacher ID is required'
            });
        }

        const filter = { teacherId };

        if (className) filter.className = className;
        if (subject) filter.subject = subject;
        if (date) filter.date = date;

        const attendance = await StudentAttendance.find(filter)
            .sort({ date: -1 });

        res.status(200).json({ attendance });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch student attendance',
            error: error.message
        });
    }
});

// GET TEACHER PROFILE
app.get('/api/teacher-profile/:teacherId', async (req, res) => {
    try {
        const { teacherId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(teacherId)) {
            return res.status(400).json({
                message: 'Invalid teacher ID'
            });
        }

        const teacher = await User.findOne({
            _id: teacherId,
            role: 'teacher'
        }).select('fullName email phone address qualification profilePhoto role');

        if (!teacher) {
            return res.status(404).json({
                message: 'Teacher not found'
            });
        }

        res.status(200).json({ teacher });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch teacher profile',
            error: error.message
        });
    }
});

// UPDATE TEACHER PROFILE
app.put('/api/teacher-profile/:teacherId', async (req, res) => {
    try {
        const { teacherId } = req.params;

        const {
            fullName,
            email,
            phone,
            address,
            qualification,
            profilePhoto
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(teacherId)) {
            return res.status(400).json({
                message: 'Invalid teacher ID'
            });
        }

        if (!fullName || !email) {
            return res.status(400).json({
                message: 'Name and email are required'
            });
        }

        if (
            profilePhoto &&
            !/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(profilePhoto)
        ) {
            return res.status(400).json({
                message: 'Please upload a valid image'
            });
        }

        if (profilePhoto && profilePhoto.length > 2800000) {
            return res.status(400).json({
                message: 'Profile photo is too large. Choose a smaller image.'
            });
        }

        const existingEmail = await User.findOne({
            email,
            _id: { $ne: teacherId }
        });

        if (existingEmail) {
            return res.status(400).json({
                message: 'This email is already registered'
            });
        }

        const teacher = await User.findOneAndUpdate(
            {
                _id: teacherId,
                role: 'teacher'
            },
            {
                $set: {
                    fullName,
                    email,
                    phone: phone || '',
                    address: address || '',
                    qualification: qualification || '',
                    profilePhoto: profilePhoto || ''
                }
            },
            {
                new: true,
                runValidators: true
            }
        ).select('fullName email phone address qualification profilePhoto role');

        if (!teacher) {
            return res.status(404).json({
                message: 'Teacher not found'
            });
        }

        res.status(200).json({
            message: 'Profile updated successfully!',
            teacher
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to update teacher profile',
            error: error.message
        });
    }
});

// GET TEACHER DASHBOARD OVERVIEW
app.get('/api/teacher-dashboard/:teacherId', async (req, res) => {
    try {
        const { teacherId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(teacherId)) {
            return res.status(400).json({
                message: 'Invalid teacher ID'
            });
        }

        const teacher = await User.findOne({
            _id: teacherId,
            role: 'teacher'
        });

        if (!teacher) {
            return res.status(404).json({
                message: 'Teacher not found'
            });
        }

        const today = getTodayDate();

        const todayDay = new Intl.DateTimeFormat('en-US', {
            timeZone: 'Asia/Kolkata',
            weekday: 'long'
        }).format(new Date());

        const todaySessions = await Timetable.countDocuments({
            teacherId,
            day: todayDay
        });

        const todayAttendance = await StudentAttendance.find({
            teacherId,
            date: today
        });

        let studentsPresentToday = 0;

        todayAttendance.forEach(record => {
            studentsPresentToday += record.students.filter(
                student => student.status === 'Present'
            ).length;
        });

        const pendingLeaves = await Leave.countDocuments({
            teacherId,
            status: 'Pending'
        });

        res.status(200).json({
            todaySessions,
            studentsPresentToday,
            pendingLeaves
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch teacher dashboard overview',
            error: error.message
        });
    }
});

/* ==========================================
   ADMIN APIs
========================================== */

// ADMIN: GET ALL USERS
app.get('/api/admin/users', async (req, res) => {
    try {
        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 });

        res.status(200).json({ users });
    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch users',
            error: error.message
        });
    }
});

// ADMIN: ADD USER
app.post('/api/admin/users', async (req, res) => {
    try {
        const {
            fullName,
            email,
            password,
            role,
            phone,
            address,
            qualification
        } = req.body;

        if (!fullName || !email || !password || !role) {
            return res.status(400).json({
                message: 'Please fill all required fields'
            });
        }

        if (!['teacher', 'hod', 'admin'].includes(role)) {
            return res.status(400).json({
                message: 'Invalid role'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must contain at least 6 characters'
            });
        }

        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(400).json({
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            fullName,
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            role,
            phone: phone || '',
            address: address || '',
            qualification: qualification || ''
        });

        res.status(201).json({
            message: 'User added successfully',
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                phone: user.phone,
                address: user.address,
                qualification: user.qualification
            }
        });
    } catch (error) {
        res.status(500).json({
            message: 'Unable to add user',
            error: error.message
        });
    }
});

// ADMIN: UPDATE USER
app.put('/api/admin/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const {
            fullName,
            email,
            password,
            role,
            phone,
            address,
            qualification
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid user ID'
            });
        }

        if (!fullName || !email || !role) {
            return res.status(400).json({
                message: 'Name, email and role are required'
            });
        }

        if (!['teacher', 'hod', 'admin'].includes(role)) {
            return res.status(400).json({
                message: 'Invalid role'
            });
        }

        if (password && password.length < 6) {
            return res.status(400).json({
                message: 'Password must contain at least 6 characters'
            });
        }

        const existingEmail = await User.findOne({
            email: email.trim().toLowerCase(),
            _id: { $ne: id }
        });

        if (existingEmail) {
            return res.status(400).json({
                message: 'Email already registered'
            });
        }

        const updateData = {
            fullName,
            email: email.trim().toLowerCase(),
            role,
            phone: phone || '',
            address: address || '',
            qualification: qualification || ''
        };

        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        const user = await User.findByIdAndUpdate(
            id,
            { $set: updateData },
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json({
            message: 'User updated successfully',
            user
        });
    } catch (error) {
        res.status(500).json({
            message: 'Unable to update user',
            error: error.message
        });
    }
});

// ADMIN: DELETE USER
app.delete('/api/admin/users/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid user ID'
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const currentAdminId = req.query.currentAdminId;

        if (currentAdminId && currentAdminId === id) {
            return res.status(400).json({
                message: 'You cannot delete your own account'
            });
        }

        if (user.role === 'admin') {
            const adminCount = await User.countDocuments({
                role: 'admin'
            });

            if (adminCount <= 1) {
                return res.status(400).json({
                    message: 'The last Admin account cannot be deleted'
                });
            }
        }

        await User.findByIdAndDelete(id);

        res.status(200).json({
            message: 'User deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Unable to delete user',
            error: error.message
        });
    }
});

// ADMIN: GET ALL SALARIES
app.get('/api/admin/salaries', async (req, res) => {
    try {
        const salaries = await Salary.find()
            .populate('teacherId', 'fullName email')
            .sort({ year: -1, createdAt: -1 });

        res.status(200).json({ salaries });
    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch salaries',
            error: error.message
        });
    }
});

// ADMIN: ADD SALARY
app.post('/api/admin/salaries', async (req, res) => {
    try {
        const {
            teacherId,
            month,
            year,
            basicSalary,
            allowances,
            attendanceDeduction,
            otherDeductions,
            sessionPayment,
            paymentStatus
        } = req.body;

        if (
            !teacherId || !month || !year ||
            basicSalary === undefined
        ) {
            return res.status(400).json({
                message: 'Please fill all required salary fields'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(teacherId)) {
            return res.status(400).json({
                message: 'Invalid teacher ID'
            });
        }

        const teacher = await User.findOne({
            _id: teacherId,
            role: 'teacher'
        });

        if (!teacher) {
            return res.status(404).json({
                message: 'Teacher not found'
            });
        }

        const values = {
            basicSalary: Number(basicSalary),
            allowances: Number(allowances || 0),
            attendanceDeduction: Number(attendanceDeduction || 0),
            otherDeductions: Number(otherDeductions || 0),
            sessionPayment: Number(sessionPayment || 0)
        };

        if (
            !Number.isInteger(Number(year)) ||
            Object.values(values).some(value =>
                !Number.isFinite(value) || value < 0
            )
        ) {
            return res.status(400).json({
                message: 'Please enter valid salary amounts and year'
            });
        }

        const netSalary = Math.max(
            0,
            values.basicSalary +
            values.allowances +
            values.sessionPayment -
            values.attendanceDeduction -
            values.otherDeductions
        );

        const status = paymentStatus === 'Paid' ? 'Paid' : 'Pending';

        const salary = await Salary.create({
            teacherId,
            month,
            year: Number(year),
            ...values,
            netSalary,
            paymentStatus: status,
            paymentDate: status === 'Paid' ? new Date() : null
        });

        await salary.populate('teacherId', 'fullName email');

        res.status(201).json({
            message: 'Salary added successfully',
            salary
        });
    } catch (error) {
        res.status(500).json({
            message: 'Unable to add salary',
            error: error.message
        });
    }
});

// ADMIN: UPDATE SALARY
app.put('/api/admin/salaries/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'Invalid salary ID'
            });
        }

        const salary = await Salary.findById(id);

        if (!salary) {
            return res.status(404).json({
                message: 'Salary record not found'
            });
        }

        const fields = [
            'basicSalary',
            'allowances',
            'attendanceDeduction',
            'otherDeductions',
            'sessionPayment'
        ];

        fields.forEach(field => {
            if (req.body[field] !== undefined) {
                salary[field] = Number(req.body[field]);
            }
        });

        if (
            fields.some(field =>
                !Number.isFinite(salary[field]) || salary[field] < 0
            )
        ) {
            return res.status(400).json({
                message: 'Salary amounts cannot be negative'
            });
        }

        if (req.body.month) salary.month = req.body.month;

        if (req.body.year !== undefined) {
            salary.year = Number(req.body.year);
        }

        salary.netSalary = Math.max(
            0,
            salary.basicSalary +
            salary.allowances +
            salary.sessionPayment -
            salary.attendanceDeduction -
            salary.otherDeductions
        );

        if (req.body.paymentStatus !== undefined) {
            if (!['Pending', 'Paid'].includes(req.body.paymentStatus)) {
                return res.status(400).json({
                    message: 'Invalid payment status'
                });
            }

            salary.paymentStatus = req.body.paymentStatus;
            salary.paymentDate =
                req.body.paymentStatus === 'Paid'
                    ? (salary.paymentDate || new Date())
                    : null;
        }

        await salary.save();
        await salary.populate('teacherId', 'fullName email');

        res.status(200).json({
            message: 'Salary updated successfully',
            salary
        });
    } catch (error) {
        res.status(500).json({
            message: 'Unable to update salary',
            error: error.message
        });
    }
});

// ADMIN: DELETE SALARY
app.delete('/api/admin/salaries/:id', async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid salary ID'
            });
        }

        const salary = await Salary.findByIdAndDelete(req.params.id);

        if (!salary) {
            return res.status(404).json({
                message: 'Salary record not found'
            });
        }

        res.status(200).json({
            message: 'Salary record deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Unable to delete salary',
            error: error.message
        });
    }
});

// ADMIN: DASHBOARD AND REPORT SUMMARY
app.get('/api/admin/overview', async (req, res) => {
    try {
        const [
            totalTeachers,
            totalHODs,
            totalAdmins,
            totalUsers,
            totalSessions,
            totalLeaves,
            pendingLeaves,
            totalSalaries,
            paidSalaries,
            pendingSalaries
        ] = await Promise.all([
            User.countDocuments({ role: 'teacher' }),
            User.countDocuments({ role: 'hod' }),
            User.countDocuments({ role: 'admin' }),
            User.countDocuments(),
            Timetable.countDocuments(),
            Leave.countDocuments(),
            Leave.countDocuments({ status: 'Pending' }),
            Salary.countDocuments(),
            Salary.countDocuments({ paymentStatus: 'Paid' }),
            Salary.countDocuments({ paymentStatus: 'Pending' })
        ]);

        const salaryTotals = await Salary.aggregate([
            {
                $group: {
                    _id: null,
                    totalNetSalary: { $sum: '$netSalary' }
                }
            }
        ]);

        const totalSalaryAmount =
            salaryTotals.length > 0
                ? salaryTotals[0].totalNetSalary
                : 0;

        res.status(200).json({
            totalTeachers,
            totalHODs,
            totalAdmins,
            totalUsers,
            totalSessions,
            totalLeaves,
            pendingLeaves,
            totalSalaries,
            paidSalaries,
            pendingSalaries,
            totalSalaryAmount
        });
    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch Admin overview',
            error: error.message
        });
    }
});

// ADMIN: GET PROFILE
app.get('/api/admin/profile/:adminId', async (req, res) => {
    try {
        const { adminId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(adminId)) {
            return res.status(400).json({
                message: 'Invalid Admin ID'
            });
        }

        const admin = await User.findOne({
            _id: adminId,
            role: 'admin'
        }).select('fullName email phone address profilePhoto role');

        if (!admin) {
            return res.status(404).json({
                message: 'Admin not found'
            });
        }

        res.status(200).json({ admin });
    } catch (error) {
        res.status(500).json({
            message: 'Unable to fetch Admin profile',
            error: error.message
        });
    }
});

// ADMIN: UPDATE PROFILE
app.put('/api/admin/profile/:adminId', async (req, res) => {
    try {
        const { adminId } = req.params;
        const { fullName, email, phone, address, profilePhoto } = req.body;

        if (!mongoose.Types.ObjectId.isValid(adminId)) {
            return res.status(400).json({
                message: 'Invalid Admin ID'
            });
        }

        if (!fullName || !email) {
            return res.status(400).json({
                message: 'Name and email are required'
            });
        }

        if (
            profilePhoto &&
            !/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(profilePhoto)
        ) {
            return res.status(400).json({
                message: 'Please upload a valid image'
            });
        }

        if (profilePhoto && profilePhoto.length > 2800000) {
            return res.status(400).json({
                message: 'Profile photo is too large'
            });
        }

        const existingEmail = await User.findOne({
            email: email.trim().toLowerCase(),
            _id: { $ne: adminId }
        });

        if (existingEmail) {
            return res.status(400).json({
                message: 'Email already registered'
            });
        }

        const admin = await User.findOneAndUpdate(
            { _id: adminId, role: 'admin' },
            {
                $set: {
                    fullName,
                    email: email.trim().toLowerCase(),
                    phone: phone || '',
                    address: address || '',
                    profilePhoto: profilePhoto || ''
                }
            },
            { new: true, runValidators: true }
        ).select('fullName email phone address profilePhoto role');

        if (!admin) {
            return res.status(404).json({
                message: 'Admin not found'
            });
        }

        res.status(200).json({
            message: 'Profile updated successfully',
            admin
        });
    } catch (error) {
        res.status(500).json({
            message: 'Unable to update Admin profile',
            error: error.message
        });
    }
});

// Start Server
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
