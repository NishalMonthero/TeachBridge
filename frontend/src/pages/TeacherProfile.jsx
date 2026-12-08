
import '../App.css';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function TeacherProfile() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem('user') || 'null');

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        address: '',
        qualification: '',
        profilePhoto: ''
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    useEffect(() => {
        if (!user || !user.id) {
            navigate('/login');
            return;
        }

        fetch(`http://localhost:5000/api/teacher-profile/${user.id}`)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Unable to load profile');
                }
                return response.json();
            })
            .then(data => {
                if (data.teacher) {
                    setFormData({
                        fullName: data.teacher.fullName || '',
                        email: data.teacher.email || '',
                        phone: data.teacher.phone || '',
                        address: data.teacher.address || '',
                        qualification: data.teacher.qualification || '',
                        profilePhoto: data.teacher.profilePhoto || ''
                    });
                }
            })
            .catch(error => {
                setMessage(error.message);
                setMessageType('error');
            })
            .finally(() => setLoading(false));
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            setMessage('Please select a JPG, PNG or WEBP image.');
            setMessageType('error');
            e.target.value = '';
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setMessage('Image must be smaller than 2 MB.');
            setMessageType('error');
            e.target.value = '';
            return;
        }

        const reader = new FileReader();

        reader.onloadend = () => {
            setFormData(prev => ({
                ...prev,
                profilePhoto: reader.result
            }));

            setMessage('');
        };

        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setMessage('');

        try {
            const response = await fetch(
                `http://localhost:5000/api/teacher-profile/${user.id}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Profile update failed');
            }

            const updatedUser = {
                ...user,
                fullName: data.teacher.fullName,
                email: data.teacher.email
            };

            localStorage.setItem('user', JSON.stringify(updatedUser));

            setMessage('Your profile has been updated successfully!');
            setMessageType('success');

        } catch (error) {
            setMessage(error.message);
            setMessageType('error');
        } finally {
            setSaving(false);
        }
    };

    if (!user) return null;

    if (loading) {
        return <div style={{ padding: '40px', textAlign: 'center' }}>
            Loading your profile...
        </div>;
    }

    const styles = {
        page: {
            minHeight: '100vh',
            background: '#f3f5fb',
            padding: '35px 20px',
            fontFamily: 'Arial, sans-serif'
        },
        container: {
            maxWidth: '900px',
            margin: 'auto'
        },
        header: {
            background: 'linear-gradient(120deg, #263d78, #5968c9)',
            color: 'white',
            borderRadius: '18px',
            padding: '30px',
            marginBottom: '25px'
        },
        photo: {
            width: '115px',
            height: '115px',
            borderRadius: '50%',
            objectFit: 'cover',
            border: '4px solid white',
            background: '#e8eaff'
        },
        card: {
            background: 'white',
            borderRadius: '18px',
            padding: '30px',
            boxShadow: '0 5px 25px rgba(0,0,0,0.05)'
        },
        grid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '22px'
        },
        field: {
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
        },
        label: {
            fontSize: '14px',
            fontWeight: '600',
            color: '#39445e'
        },
        input: {
            width: '100%',
            padding: '13px 14px',
            border: '1px solid #dce1ed',
            borderRadius: '9px',
            fontSize: '14px',
            boxSizing: 'border-box',
            outlineColor: '#5368c9'
        },
        button: {
            background: 'linear-gradient(120deg, #3156b8, #7056c9)',
            color: 'white',
            border: 'none',
            padding: '14px 28px',
            borderRadius: '9px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '15px'
        },
        backButton: {
            background: 'white',
            color: '#34436e',
            border: '1px solid #dce1ed',
            padding: '12px 20px',
            borderRadius: '9px',
            cursor: 'pointer',
            fontWeight: '600'
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.container}>

                <button
                    style={{ ...styles.backButton, marginBottom: '20px' }}
                    onClick={() => navigate('/teacher-dashboard')}
                >
                    ← Back to Dashboard
                </button>

                <div style={styles.header}>
                    <h1 style={{ margin: '0 0 8px', fontSize: '27px' }}>
                        My Profile
                    </h1>

                    <p style={{ margin: 0, color: '#e0e6ff' }}>
                        Manage your personal and professional information
                    </p>

                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '22px',
                        marginTop: '25px',
                        flexWrap: 'wrap'
                    }}>
                        <img
                            src={
                                formData.profilePhoto ||
                                'https://ui-avatars.com/api/?name=Teacher&background=e8eaff&color=344b91&size=200'
                            }
                            alt="Profile"
                            style={styles.photo}
                        />

                        <div>
                            <h2 style={{ margin: '0 0 8px', fontSize: '22px' }}>
                                {formData.fullName || 'Teacher Name'}
                            </h2>

                            <p style={{ margin: '0 0 12px', color: '#e0e6ff' }}>
                                Teacher Account
                            </p>

                            <label style={{
                                display: 'inline-block',
                                background: 'white',
                                color: '#344b91',
                                padding: '10px 16px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontSize: '13px',
                                fontWeight: '600'
                            }}>
                                📷 Change Photo

                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    onChange={handlePhotoChange}
                                    style={{ display: 'none' }}
                                />
                            </label>

                            <p style={{
                                fontSize: '11px',
                                color: '#e0e6ff',
                                marginTop: '8px'
                            }}>
                                JPG, PNG or WEBP · Maximum 2 MB
                            </p>
                        </div>
                    </div>
                </div>

                <form style={styles.card} onSubmit={handleSubmit}>

                    <h2 style={{
                        color: '#263d78',
                        marginTop: 0,
                        marginBottom: '8px'
                    }}>
                        Personal Information
                    </h2>

                    <p style={{
                        color: '#8a93a7',
                        fontSize: '13px',
                        marginBottom: '28px'
                    }}>
                        Update your details below.
                    </p>

                    <div style={styles.grid}>

                        <div style={styles.field}>
                            <label style={styles.label}>Full Name</label>
                            <input
                                style={styles.input}
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                placeholder="Enter your full name"
                                required
                            />
                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>Phone Number</label>
                            <input
                                style={styles.input}
                                name="phone"
                                type="tel"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="Enter phone number"
                            />
                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>Email Address</label>
                            <input
                                style={styles.input}
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter email address"
                                required
                            />
                        </div>

                        <div style={styles.field}>
                            <label style={styles.label}>Qualification</label>
                            <input
                                style={styles.input}
                                name="qualification"
                                value={formData.qualification}
                                onChange={handleChange}
                                placeholder="e.g. M.Tech, M.Sc, B.Ed"
                            />
                        </div>

                        <div style={{
                            ...styles.field,
                            gridColumn: '1 / -1'
                        }}>
                            <label style={styles.label}>Address</label>
                            <textarea
                                style={{
                                    ...styles.input,
                                    minHeight: '100px',
                                    resize: 'vertical'
                                }}
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                placeholder="Enter your residential address"
                            />
                        </div>

                    </div>

                    {message && (
                        <div style={{
                            marginTop: '22px',
                            padding: '13px',
                            borderRadius: '8px',
                            background: messageType === 'success'
                                ? '#e8f8ef'
                                : '#fff0f0',
                            color: messageType === 'success'
                                ? '#16834a'
                                : '#c0392b',
                            fontSize: '14px'
                        }}>
                            {message}
                        </div>
                    )}

                    <div style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        marginTop: '28px'
                    }}>
                        <button
                            type="submit"
                            style={styles.button}
                            disabled={saving}
                        >
                            {saving ? 'Saving...' : '✓ Save Profile Changes'}
                        </button>
                    </div>

                </form>

                <p style={{
                    textAlign: 'center',
                    color: '#929bb0',
                    fontSize: '12px',
                    marginTop: '22px'
                }}>
                    TeachBridge · Teacher Profile
                </p>

            </div>
        </div>
    );
}

export default TeacherProfile;
