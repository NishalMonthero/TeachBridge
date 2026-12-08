
import { useState } from 'react';

function StudentMarks() {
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

    try {
      setLoading(true);

      const user = JSON.parse(localStorage.getItem('user') || 'null');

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

  const inputStyle = {
    width: '100%',
    padding: '11px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    boxSizing: 'border-box'
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '7px',
    fontWeight: '600',
    color: '#374151'
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f3f6fa',
      padding: '30px',
      fontFamily: 'Arial, sans-serif'
    }}>

      <div style={{
        maxWidth: '1100px',
        margin: 'auto'
      }}>

        <h1 style={{ color: '#172554', marginBottom: '5px' }}>
          Student Marks Management
        </h1>

        <p style={{ color: '#64748b', marginBottom: '25px' }}>
          Enter, save and view student examination marks.
        </p>

        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '12px',
          boxShadow: '0 3px 12px rgba(0,0,0,0.05)',
          marginBottom: '25px'
        }}>

          <h2 style={{ color: '#172554', marginTop: 0 }}>
            Add Student Marks
          </h2>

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
                cursor: 'pointer',
                fontWeight: 'bold'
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

        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '12px',
          boxShadow: '0 3px 12px rgba(0,0,0,0.05)'
        }}>

          <h2 style={{ color: '#172554', marginTop: 0 }}>
            View Student Marks
          </h2>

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

          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left'
            }}>

              <thead>
                <tr style={{ background: '#eaf0f8' }}>
                  {['Student', 'USN', 'Class', 'Subject', 'Exam', 'Marks'].map(
                    heading => (
                      <th key={heading} style={{
                        padding: '13px',
                        borderBottom: '1px solid #ddd'
                      }}>
                        {heading}
                      </th>
                    )
                  )}
                </tr>
              </thead>

              <tbody>
                {marksList.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{
                      padding: '20px',
                      textAlign: 'center',
                      color: '#64748b'
                    }}>
                      No marks found. Search to view saved marks.
                    </td>
                  </tr>
                ) : (
                  marksList.map((item) => (
                    <tr key={item._id}>
                      <td style={{ padding: '13px' }}>{item.studentName}</td>
                      <td style={{ padding: '13px' }}>{item.usn}</td>
                      <td style={{ padding: '13px' }}>{item.className}</td>
                      <td style={{ padding: '13px' }}>{item.subject}</td>
                      <td style={{ padding: '13px' }}>{item.examType}</td>
                      <td style={{ padding: '13px' }}>
                        {item.marksObtained} / {item.maxMarks}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>

            </table>
          </div>

        </div>

      </div>
    </div>
  );
}

export default StudentMarks;
