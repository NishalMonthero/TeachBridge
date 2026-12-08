
import '../App.css';
import { Link } from 'react-router-dom';
import { useState } from 'react';

function Register() {

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');


  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch('http://localhost:5000/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fullName,
          email,
          password,
          role
        })
      });

      const data = await response.json();

      alert(data.message);

      if (response.ok) {
        setFullName('');
        setEmail('');
        setPassword('');
        setRole('');
      }

    } catch (error) {
      alert('Unable to connect to server');
      console.log(error);
    }
  };


  return (
    <div className="login-container">
      <div className="login-box">

        <h1>TeachBridge</h1>

        <p className="subtitle">
          Teacher Activity Management System
        </p>

        <h2>Create Account</h2>

        <p className="description">
          Register to get started
        </p>

        <form onSubmit={handleRegister}>

          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Create password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <label>Select Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
          >
            <option value="">Select your role</option>
            <option value="teacher">Teacher</option>
            <option value="hod">HOD</option>
            <option value="admin">Admin</option>
          </select>

          <button type="submit">Register</button>

        </form>

        <p className="footer">
          Already have an account?
          <Link to="/login"> Login</Link>
        </p>

      </div>
    </div>
  );
}

export default Register;
