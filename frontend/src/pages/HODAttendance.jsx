
import { useState, useEffect } from 'react';
import '../App.css';

function HODAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      setMessage('');

      const response = await fetch(
        'http://localhost:5000/api/hod/attendance'
      );

      const data = await response.json();

      console.log('HOD Attendance API Response:', data);

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to fetch attendance'
        );
      }

      let records = [];

      if (Array.isArray(data)) {
        records = data;
      } else if (Array.isArray(data.attendance)) {
        records = data.attendance;
      } else if (Array.isArray(data.teachers)) {
        records = data.teachers;
      } else if (Array.isArray(data.data)) {
        records = data.data;
      } else {
        throw new Error(
          data.message || 'Backend did not return a teacher attendance list. Check the console.'
        );
      }

      setAttendance(records);

    } catch (error) {
      console.error('Attendance Error:', error);
      setMessage(error.message);
      setAttendance([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const formatTime = (time) => {
    if (!time) {
      return '--';
    }

    return new Date(time).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="dashboard-layout">

      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <p className="header-label">
              DEPARTMENT MANAGEMENT
            </p>
            <h2>Teachers' Attendance</h2>
          </div>
        </header>

        <section className="dashboard-section">

          <div className="section-heading">
            <div>
              <h2>Today's Attendance</h2>
              <p>
                Monitor teachers' college check-in and check-out.
              </p>
            </div>

            <button onClick={fetchAttendance}>
              Refresh
            </button>
          </div>

          {loading && (
            <p>Loading attendance...</p>
          )}

          {!loading && message && (
            <p style={{ color: 'red' }}>
              {message}
            </p>
          )}

          {!loading && !message && (
            <div style={{ overflowX: 'auto' }}>

              <table className="attendance-table">

                <thead>
                  <tr>
                    <th>Teacher Name</th>
                    <th>Email</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>

                  {attendance.length === 0 ? (
                    <tr>
                      <td colSpan="5">
                        No teacher attendance records found.
                      </td>
                    </tr>
                  ) : (

                    attendance.map((teacher, index) => (
                      <tr key={teacher._id || teacher.userId || index}>

                        <td>
                          {teacher.name || teacher.fullName || 'Unknown'}
                        </td>

                        <td>
                          {teacher.email || '--'}
                        </td>

                        <td>
                          {formatTime(teacher.checkIn)}
                        </td>

                        <td>
                          {formatTime(teacher.checkOut)}
                        </td>

                        <td>
                          {teacher.status || 'Unknown'}
                        </td>

                      </tr>
                    ))

                  )}

                </tbody>

              </table>

            </div>
          )}

          <button
            onClick={() => window.history.back()}
            style={{ marginTop: '20px' }}
          >
            Back to Dashboard
          </button>

        </section>

      </main>

    </div>
  );
}

export default HODAttendance;
