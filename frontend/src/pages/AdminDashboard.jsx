
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';

const API = 'http://localhost:5000/api';

function AdminDashboard() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    const [activePage, setActivePage] = useState('Dashboard');
    const [users, setUsers] = useState([]);
    const [salaries, setSalaries] = useState([]);
    const [overview, setOverview] = useState({});
    const [profile, setProfile] = useState({});
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [editingUser, setEditingUser] = useState(null);
    const [editingSalary, setEditingSalary] = useState(null);

    const emptyUser = {
        fullName: '',
        email: '',
        password: '',
        role: 'teacher',
        phone: '',
        address: '',
        qualification: ''
    };

    const emptySalary = {
        teacherId: '',
        month: 'January',
        year: new Date().getFullYear(),
        basicSalary: '',
        allowances: 0,
        attendanceDeduction: 0,
        otherDeductions: 0,
        sessionPayment: 0,
        paymentStatus: 'Pending'
    };

    const [userForm, setUserForm] = useState(emptyUser);
    const [salaryForm, setSalaryForm] = useState(emptySalary);

    const adminId = user?.id;

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/login');
            return;
        }

        loadOverview();
        loadUsers();
        loadSalaries();
        loadProfile();
    }, []);

    const request = async (url, options = {}) => {
        const response = await fetch(`${API}${url}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...(options.headers || {})
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Something went wrong');
        }

        return data;
    };

    const loadOverview = async () => {
        try {
            const data = await request('/admin/overview');
            setOverview(data);
        } catch (err) {
            setError(err.message);
        }
    };

    const loadUsers = async () => {
        try {
            const data = await request('/admin/users');
            setUsers(data.users || []);
        } catch (err) {
            setError(err.message);
        }
    };

    const loadSalaries = async () => {
        try {
            const data = await request('/admin/salaries');
            setSalaries(data.salaries || []);
        } catch (err) {
            setError(err.message);
        }
    };

    const loadProfile = async () => {
        if (!adminId) return;

        try {
            const data = await request(`/admin/profile/${adminId}`);
            setProfile(data.admin || {});
        } catch (err) {
            setError(err.message);
        }
    };

    const clearMessages = () => {
        setMessage('');
        setError('');
    };

    const changePage = (page) => {
        setActivePage(page);
        clearMessages();
        setSearch('');
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    const filteredUsers = useMemo(() => {
        return users.filter(item => {
            const matchesRole =
                roleFilter === 'all' || item.role === roleFilter;

            const text =
                `${item.fullName} ${item.email}`.toLowerCase();

            return matchesRole && text.includes(search.toLowerCase());
        });
    }, [users, roleFilter, search]);

    const openAddUser = () => {
        setEditingUser(null);
        setUserForm(emptyUser);
        clearMessages();
    };

    const openEditUser = (item) => {
        setEditingUser(item._id);
        setUserForm({
            fullName: item.fullName || '',
            email: item.email || '',
            password: '',
            role: item.role || 'teacher',
            phone: item.phone || '',
            address: item.address || '',
            qualification: item.qualification || ''
        });
        clearMessages();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const saveUser = async (event) => {
        event.preventDefault();
        clearMessages();

        try {
            const url = editingUser
                ? `/admin/users/${editingUser}`
                : '/admin/users';

            const method = editingUser ? 'PUT' : 'POST';

            const body = { ...userForm };

            if (editingUser && !body.password) {
                delete body.password;
            }

            const data = await request(url, {
                method,
                body: JSON.stringify(body)
            });

            setMessage(data.message);
            setUserForm(emptyUser);
            setEditingUser(null);
            await loadUsers();
            await loadOverview();
        } catch (err) {
            setError(err.message);
        }
    };

    const deleteUser = async (id) => {
        if (!window.confirm('Are you sure you want to delete this account?')) {
            return;
        }

        clearMessages();

        try {
            const data = await request(
                `/admin/users/${id}?currentAdminId=${adminId}`,
                { method: 'DELETE' }
            );

            setMessage(data.message);
            await loadUsers();
            await loadOverview();
        } catch (err) {
            setError(err.message);
        }
    };

    const filteredSalaries = salaries;

    const openAddSalary = () => {
        setEditingSalary(null);
        setSalaryForm(emptySalary);
        clearMessages();
    };

    const openEditSalary = (item) => {
        setEditingSalary(item._id);
        setSalaryForm({
            teacherId: item.teacherId?._id || '',
            month: item.month,
            year: item.year,
            basicSalary: item.basicSalary,
            allowances: item.allowances,
            attendanceDeduction: item.attendanceDeduction,
            otherDeductions: item.otherDeductions,
            sessionPayment: item.sessionPayment,
            paymentStatus: item.paymentStatus
        });
        clearMessages();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const calculatedNetSalary = Math.max(
        0,
        Number(salaryForm.basicSalary || 0) +
        Number(salaryForm.allowances || 0) +
        Number(salaryForm.sessionPayment || 0) -
        Number(salaryForm.attendanceDeduction || 0) -
        Number(salaryForm.otherDeductions || 0)
    );

    const saveSalary = async (event) => {
        event.preventDefault();
        clearMessages();

        try {
            const url = editingSalary
                ? `/admin/salaries/${editingSalary}`
                : '/admin/salaries';

            const method = editingSalary ? 'PUT' : 'POST';

            const data = await request(url, {
                method,
                body: JSON.stringify(salaryForm)
            });

            setMessage(data.message);
            setSalaryForm(emptySalary);
            setEditingSalary(null);
            await loadSalaries();
            await loadOverview();
        } catch (err) {
            setError(err.message);
        }
    };

    const deleteSalary = async (id) => {
        if (!window.confirm('Delete this salary record?')) return;

        clearMessages();

        try {
            const data = await request(`/admin/salaries/${id}`, {
                method: 'DELETE'
            });

            setMessage(data.message);
            await loadSalaries();
            await loadOverview();
        } catch (err) {
            setError(err.message);
        }
    };

    const updateProfile = async (event) => {
        event.preventDefault();
        clearMessages();

        try {
            const data = await request(`/admin/profile/${adminId}`, {
                method: 'PUT',
                body: JSON.stringify(profile)
            });

            setProfile(data.admin);

            const updatedUser = {
                ...user,
                fullName: data.admin.fullName,
                email: data.admin.email
            };

            localStorage.setItem('user', JSON.stringify(updatedUser));

            setMessage(data.message);
        } catch (err) {
            setError(err.message);
        }
    };

    const handlePhoto = (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setError('Please choose an image file');
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setError('Please choose an image smaller than 2 MB');
            return;
        }

        const reader = new FileReader();

        reader.onloadend = () => {
            setProfile(previous => ({
                ...previous,
                profilePhoto: reader.result
            }));
        };

        reader.readAsDataURL(file);
    };

    const money = (amount) =>
        `₹${Number(amount || 0).toLocaleString('en-IN')}`;

    const pageDescriptions = {
        Dashboard: 'Monitor the overall institution.',
        'Manage Users': 'Add and manage all registered accounts.',
        'Manage Salary': 'Manage teacher salary records and payments.',
        Reports: 'View institution-wide statistics and summaries.',
        'My Profile': 'View and update your account details.'
    };

    return (
        <div className="dashboard-layout hod-layout admin-layout">

            <aside className="sidebar hod-sidebar">
                <div className="brand">
                    <div className="brand-icon">T</div>
                    <h2>TeachBridge</h2>
                </div>

                <p className="menu-heading">ADMIN MENU</p>

                <nav className="sidebar-menu">
                    {[
                        ['Dashboard', '▦'],
                        ['Manage Users', '♙'],
                        ['Manage Salary', '₹'],
                        ['Reports', '▤'],
                        ['My Profile', '⚙']
                    ].map(([page, icon]) => (
                        <button
                            key={page}
                            className={`menu-item ${activePage === page ? 'active' : ''}`}
                            onClick={() => changePage(page)}
                        >
                            <span>{icon}</span>
                            {page}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <button className="logout-button" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </aside>

            <main className="dashboard-main hod-main">

                <header className="dashboard-header">
                    <div>
                        <p className="header-label">INSTITUTION MANAGEMENT</p>
                        <h2>Admin {activePage}</h2>
                    </div>

                    <div className="user-info">
                        <div className="user-avatar">
                            {user?.fullName?.charAt(0).toUpperCase() || 'A'}
                        </div>
                        <div>
                            <h4>{user?.fullName || 'Admin'}</h4>
                            <p>Administrator</p>
                        </div>
                    </div>
                </header>

                <section className="hod-page-banner admin-page-banner">
                    <div>
                        <span>TEACHBRIDGE ADMINISTRATION</span>
                        <h1>{activePage}</h1>
                        <p>{pageDescriptions[activePage]}</p>
                    </div>
                    <div className="hod-banner-icon">✦</div>
                </section>

                {message && <div className="hod-message">{message}</div>}
                {error && <div className="hod-error">{error}</div>}

                {activePage === 'Dashboard' && (
                    <>
                        <div className="hod-section-title">
                            <div>
                                <h2>Institution Overview</h2>
                                <p>Summary of users and institution activities.</p>
                            </div>
                            <button
                                className="hod-refresh"
                                onClick={() => {
                                    loadOverview();
                                    loadUsers();
                                    loadSalaries();
                                }}
                            >
                                Refresh
                            </button>
                        </div>

                        <div className="stats-grid">
                            <div className="stat-card hod-stat">
                                <div className="hod-big-icon blue">♙</div>
                                <h3>Total Teachers</h3>
                                <h2>{overview.totalTeachers ?? 0}</h2>
                                <p>Registered teachers</p>
                            </div>

                            <div className="stat-card hod-stat">
                                <div className="hod-big-icon green">✓</div>
                                <h3>Total HODs</h3>
                                <h2>{overview.totalHODs ?? 0}</h2>
                                <p>Department heads</p>
                            </div>

                            <div className="stat-card hod-stat">
                                <div className="hod-big-icon orange">♧</div>
                                <h3>Total Users</h3>
                                <h2>{overview.totalUsers ?? 0}</h2>
                                <p>All registered accounts</p>
                            </div>

                            <div className="stat-card hod-stat">
                                <div className="hod-big-icon purple">▣</div>
                                <h3>Total Sessions</h3>
                                <h2>{overview.totalSessions ?? 0}</h2>
                                <p>Scheduled sessions</p>
                            </div>

                            <div className="stat-card hod-stat">
                                <div className="hod-big-icon pink">₹</div>
                                <h3>Salary Records</h3>
                                <h2>{overview.totalSalaries ?? 0}</h2>
                                <p>Created salary records</p>
                            </div>

                            <div className="stat-card hod-stat">
                                <div className="hod-big-icon green">✓</div>
                                <h3>Pending Leaves</h3>
                                <h2>{overview.pendingLeaves ?? 0}</h2>
                                <p>Awaiting HOD decision</p>
                            </div>
                        </div>

                        <section className="hod-panel admin-summary-panel">
                            <h2>Quick Access</h2>
                            <div className="hod-management-grid">
                                {[
                                    ['Manage Users', 'Add and manage institution accounts.', 'blue'],
                                    ['Manage Salary', 'Create and update teacher salaries.', 'green'],
                                    ['Reports', 'View institution-wide summaries.', 'purple'],
                                    ['My Profile', 'Update your Admin details.', 'pink']
                                ].map(([page, description, color]) => (
                                    <button
                                        className="hod-management-card"
                                        key={page}
                                        onClick={() => changePage(page)}
                                    >
                                        <div className={`hod-management-icon ${color}`}>✦</div>
                                        <h3>{page}</h3>
                                        <p>{description}</p>
                                        <span>Open section →</span>
                                    </button>
                                ))}
                            </div>
                        </section>
                    </>
                )}

                {activePage === 'Manage Users' && (
                    <>
                        <section className="hod-panel">
                            <div className="hod-section-title">
                                <div>
                                    <h2>{editingUser ? 'Edit User' : 'Add New User'}</h2>
                                    <p>Create or update Teacher, HOD and Admin accounts.</p>
                                </div>
                            </div>

                            <form onSubmit={saveUser}>
                                <div className="hod-form-grid">
                                    <div className="hod-field">
                                        <label>Full Name *</label>
                                        <input
                                            value={userForm.fullName}
                                            onChange={e => setUserForm({
                                                ...userForm,
                                                fullName: e.target.value
                                            })}
                                            required
                                        />
                                    </div>

                                    <div className="hod-field">
                                        <label>Email *</label>
                                        <input
                                            type="email"
                                            value={userForm.email}
                                            onChange={e => setUserForm({
                                                ...userForm,
                                                email: e.target.value
                                            })}
                                            required
                                        />
                                    </div>

                                    <div className="hod-field">
                                        <label>{editingUser ? 'New Password (optional)' : 'Password *'}</label>
                                        <input
                                            type="password"
                                            value={userForm.password}
                                            onChange={e => setUserForm({
                                                ...userForm,
                                                password: e.target.value
                                            })}
                                            required={!editingUser}
                                            minLength="6"
                                            placeholder={editingUser ? 'Leave blank to keep current password' : ''}
                                        />
                                    </div>

                                    <div className="hod-field">
                                        <label>Role *</label>
                                        <select
                                            value={userForm.role}
                                            onChange={e => setUserForm({
                                                ...userForm,
                                                role: e.target.value
                                            })}
                                        >
                                            <option value="teacher">Teacher</option>
                                            <option value="hod">HOD</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    </div>

                                    <div className="hod-field">
                                        <label>Phone</label>
                                        <input
                                            value={userForm.phone}
                                            onChange={e => setUserForm({
                                                ...userForm,
                                                phone: e.target.value
                                            })}
                                        />
                                    </div>

                                    <div className="hod-field">
                                        <label>Qualification</label>
                                        <input
                                            value={userForm.qualification}
                                            onChange={e => setUserForm({
                                                ...userForm,
                                                qualification: e.target.value
                                            })}
                                        />
                                    </div>

                                    <div className="hod-field admin-full-field">
                                        <label>Address</label>
                                        <input
                                            value={userForm.address}
                                            onChange={e => setUserForm({
                                                ...userForm,
                                                address: e.target.value
                                            })}
                                        />
                                    </div>
                                </div>

                                <div className="hod-form-actions">
                                    <button className="hod-primary-btn" type="submit">
                                        {editingUser ? 'Update User' : 'Add User'}
                                    </button>
                                    <button
                                        className="hod-secondary-btn"
                                        type="button"
                                        onClick={openAddUser}
                                    >
                                        Clear
                                    </button>
                                </div>
                            </form>
                        </section>

                        <section className="hod-panel admin-list-panel">
                            <div className="hod-section-title">
                                <div>
                                    <h2>Registered Users</h2>
                                    <p>{filteredUsers.length} account(s) found.</p>
                                </div>
                            </div>

                            <div className="hod-filters">
                                <input
                                    placeholder="Search name or email..."
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                />

                                <select
                                    value={roleFilter}
                                    onChange={e => setRoleFilter(e.target.value)}
                                >
                                    <option value="all">All Roles</option>
                                    <option value="teacher">Teachers</option>
                                    <option value="hod">HODs</option>
                                    <option value="admin">Admins</option>
                                </select>
                            </div>

                            <div className="hod-table-wrap">
                                <table className="hod-table">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Role</th>
                                            <th>Phone</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredUsers.map(item => (
                                            <tr key={item._id}>
                                                <td className="hod-teacher-name">{item.fullName}</td>
                                                <td>{item.email}</td>
                                                <td>
                                                    <span className="hod-status approved">
                                                        {item.role.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td>{item.phone || '—'}</td>
                                                <td>
                                                    <button
                                                        className="hod-edit-btn"
                                                        onClick={() => openEditUser(item)}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        className="hod-delete-btn"
                                                        onClick={() => deleteUser(item._id)}
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}

                                        {filteredUsers.length === 0 && (
                                            <tr>
                                                <td colSpan="5" className="hod-empty">
                                                    No users found.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </>
                )}

                {activePage === 'Manage Salary' && (
                    <>
                        <section className="hod-panel">
                            <div className="hod-section-title">
                                <div>
                                    <h2>{editingSalary ? 'Update Salary' : 'Add Teacher Salary'}</h2>
                                    <p>Net salary = Basic + Allowances + Session Payment − Deductions.</p>
                                </div>
                            </div>

                            <form onSubmit={saveSalary}>
                                <div className="hod-form-grid">
                                    <div className="hod-field">
                                        <label>Teacher *</label>
                                        <select
                                            value={salaryForm.teacherId}
                                            onChange={e => setSalaryForm({
                                                ...salaryForm,
                                                teacherId: e.target.value
                                            })}
                                            required
                                            disabled={Boolean(editingSalary)}
                                        >
                                            <option value="">Select Teacher</option>
                                            {users.filter(item => item.role === 'teacher').map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.fullName} ({item.email})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="hod-field">
                                        <label>Month *</label>
                                        <select
                                            value={salaryForm.month}
                                            onChange={e => setSalaryForm({
                                                ...salaryForm,
                                                month: e.target.value
                                            })}
                                        >
                                            {[
                                                'January', 'February', 'March',
                                                'April', 'May', 'June',
                                                'July', 'August', 'September',
                                                'October', 'November', 'December'
                                            ].map(month => (
                                                <option key={month}>{month}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="hod-field">
                                        <label>Year *</label>
                                        <input
                                            type="number"
                                            min="2000"
                                            value={salaryForm.year}
                                            onChange={e => setSalaryForm({
                                                ...salaryForm,
                                                year: e.target.value
                                            })}
                                            required
                                        />
                                    </div>

                                    {[
                                        ['basicSalary', 'Basic Salary *'],
                                        ['allowances', 'Allowances'],
                                        ['attendanceDeduction', 'Attendance Deduction'],
                                        ['otherDeductions', 'Other Deductions'],
                                        ['sessionPayment', 'Session Payment']
                                    ].map(([field, label]) => (
                                        <div className="hod-field" key={field}>
                                            <label>{label} (₹)</label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={salaryForm[field]}
                                                onChange={e => setSalaryForm({
                                                    ...salaryForm,
                                                    [field]: e.target.value
                                                })}
                                                required={field === 'basicSalary'}
                                            />
                                        </div>
                                    ))}

                                    <div className="hod-field">
                                        <label>Payment Status</label>
                                        <select
                                            value={salaryForm.paymentStatus}
                                            onChange={e => setSalaryForm({
                                                ...salaryForm,
                                                paymentStatus: e.target.value
                                            })}
                                        >
                                            <option value="Pending">Pending</option>
                                            <option value="Paid">Paid</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="admin-net-preview">
                                    <span>Calculated Net Salary</span>
                                    <strong>{money(calculatedNetSalary)}</strong>
                                </div>

                                <div className="hod-form-actions">
                                    <button className="hod-primary-btn" type="submit">
                                        {editingSalary ? 'Update Salary' : 'Save Salary'}
                                    </button>
                                    <button
                                        className="hod-secondary-btn"
                                        type="button"
                                        onClick={openAddSalary}
                                    >
                                        Clear
                                    </button>
                                </div>
                            </form>
                        </section>

                        <section className="hod-panel admin-list-panel">
                            <div className="hod-section-title">
                                <div>
                                    <h2>Teacher Salary Records</h2>
                                    <p>View and update salary payments.</p>
                                </div>
                            </div>

                            <div className="hod-table-wrap">
                                <table className="hod-table">
                                    <thead>
                                        <tr>
                                            <th>Teacher</th>
                                            <th>Month / Year</th>
                                            <th>Basic</th>
                                            <th>Net Salary</th>
                                            <th>Status</th>
                                            <th>Payment Date</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredSalaries.map(item => (
                                            <tr key={item._id}>
                                                <td className="hod-teacher-name">
                                                    {item.teacherId?.fullName || 'Teacher unavailable'}
                                                </td>
                                                <td>{item.month} {item.year}</td>
                                                <td>{money(item.basicSalary)}</td>
                                                <td>{money(item.netSalary)}</td>
                                                <td>
                                                    <span className={`hod-status ${item.paymentStatus === 'Paid' ? 'approved' : 'pending'}`}>
                                                        {item.paymentStatus}
                                                    </span>
                                                </td>
                                                <td>
                                                    {item.paymentDate
                                                        ? new Date(item.paymentDate).toLocaleDateString('en-IN')
                                                        : '—'}
                                                </td>
                                                <td>
                                                    <button
                                                        className="hod-edit-btn"
                                                        onClick={() => openEditSalary(item)}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        className="hod-delete-btn"
                                                        onClick={() => deleteSalary(item._id)}
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}

                                        {filteredSalaries.length === 0 && (
                                            <tr>
                                                <td colSpan="7" className="hod-empty">
                                                    No salary records found.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </>
                )}

                {activePage === 'Reports' && (
                    <>
                        <div className="hod-section-title">
                            <div>
                                <h2>Institution Reports</h2>
                                <p>Current totals from the TeachBridge database.</p>
                            </div>
                            <button
                                className="hod-refresh"
                                onClick={loadOverview}
                            >
                                Refresh Reports
                            </button>
                        </div>

                        <div className="stats-grid">
                            {[
                                ['Total Users', overview.totalUsers],
                                ['Teachers', overview.totalTeachers],
                                ['HODs', overview.totalHODs],
                                ['Admins', overview.totalAdmins],
                                ['Scheduled Sessions', overview.totalSessions],
                                ['Total Leave Applications', overview.totalLeaves],
                                ['Pending Leaves', overview.pendingLeaves],
                                ['Salary Records', overview.totalSalaries],
                                ['Paid Salaries', overview.paidSalaries],
                                ['Pending Salaries', overview.pendingSalaries]
                            ].map(([label, value]) => (
                                <div className="stat-card hod-stat" key={label}>
                                    <h3>{label}</h3>
                                    <h2>{value ?? 0}</h2>
                                </div>
                            ))}
                        </div>

                        <section className="hod-panel admin-report-total">
                            <h3>Total Net Salary Amount</h3>
                            <h2>{money(overview.totalSalaryAmount)}</h2>
                            <p>Sum of all saved salary records.</p>
                        </section>
                    </>
                )}

                {activePage === 'My Profile' && (
                    <section className="hod-profile-card">
                        <div className="hod-profile-top">
                            <div className="hod-profile-avatar admin-profile-avatar">
                                {profile.profilePhoto
                                    ? <img src={profile.profilePhoto} alt="Admin profile" />
                                    : (profile.fullName?.charAt(0).toUpperCase() || 'A')}
                            </div>
                            <div>
                                <h2>{profile.fullName || user?.fullName || 'Admin'}</h2>
                                <p>{profile.email || user?.email}</p>
                                <span className="hod-profile-badge">Administrator</span>
                            </div>
                        </div>

                        <form onSubmit={updateProfile}>
                            <div className="admin-photo-field">
                                <label>Profile Photo</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handlePhoto}
                                />
                            </div>

                            <div className="hod-form-grid admin-profile-form">
                                <div className="hod-field">
                                    <label>Full Name *</label>
                                    <input
                                        value={profile.fullName || ''}
                                        onChange={e => setProfile({
                                            ...profile,
                                            fullName: e.target.value
                                        })}
                                        required
                                    />
                                </div>

                                <div className="hod-field">
                                    <label>Email *</label>
                                    <input
                                        type="email"
                                        value={profile.email || ''}
                                        onChange={e => setProfile({
                                            ...profile,
                                            email: e.target.value
                                        })}
                                        required
                                    />
                                </div>

                                <div className="hod-field">
                                    <label>Phone</label>
                                    <input
                                        value={profile.phone || ''}
                                        onChange={e => setProfile({
                                            ...profile,
                                            phone: e.target.value
                                        })}
                                    />
                                </div>

                                <div className="hod-field">
                                    <label>Address</label>
                                    <input
                                        value={profile.address || ''}
                                        onChange={e => setProfile({
                                            ...profile,
                                            address: e.target.value
                                        })}
                                    />
                                </div>
                            </div>

                            <div className="hod-form-actions">
                                <button className="hod-primary-btn" type="submit">
                                    Save Profile
                                </button>
                            </div>
                        </form>
                    </section>
                )}

                <footer className="dashboard-footer">
                    © 2026 TeachBridge. All rights reserved.
                </footer>
            </main>
        </div>
    );
}

export default AdminDashboard;
