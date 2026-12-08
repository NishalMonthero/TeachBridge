
import '../App.css';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch('http://localhost:5000/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (response.ok) {
                // Save logged-in user
                localStorage.setItem('user', JSON.stringify(data.user));

                alert(data.message);

                // Convert role to lowercase before checking
                const role = data.user.role.toLowerCase();

                if (role === 'teacher') {
                    navigate('/teacher-dashboard');
                }
                else if (role === 'hod') {
                    navigate('/hod-dashboard');
                }
                else if (role === 'admin') {
                    navigate('/admin-dashboard');
                }
                else {
                    alert('Invalid user role: ' + data.user.role);
                }

            } else {
                alert(data.message);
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
                    Teacher ERP Management System
                </p>

                <h2>Welcome Back!</h2>

                <p className="description">
                    Please login to continue
                </p>

                <form onSubmit={handleLogin}>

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
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <div className="forgot">
                        <a href="#">Forgot Password?</a>
                    </div>

                    <button type="submit">Login</button>

                </form>

                <p className="footer">
                    Don't have an account?
                    <Link to="/register"> Register</Link>
                </p>

            </div>
        </div>
    );
}

export default Login;
