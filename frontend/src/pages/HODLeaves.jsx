
import { useEffect, useState } from 'react';
import HODLayout from './HODLayout';

const API = 'http://localhost:5000';

function HODLeaves() {
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [filter, setFilter] = useState('All');

    const fetchLeaves = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API}/api/hod/leaves`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to fetch leaves');
            }

            setLeaves(data.leaves || []);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeaves();
    }, []);

    const updateStatus = async (id, status) => {
        const action = status === 'Approved' ? 'approve' : 'reject';

        if (!window.confirm(`Are you sure you want to ${action} this leave?`)) {
            return;
        }

        try {
            const response = await fetch(`${API}/api/hod/leaves/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to update leave');
            }

            setMessage(data.message);
            await fetchLeaves();
        } catch (error) {
            setMessage(error.message);
        }
    };

    const pending = leaves.filter(item => item.status === 'Pending').length;
    const approved = leaves.filter(item => item.status === 'Approved').length;
    const rejected = leaves.filter(item => item.status === 'Rejected').length;

    const filtered = leaves.filter(item =>
        filter === 'All' || item.status === filter
    );

    return (
        <HODLayout title="Leave Approvals" active="/hod-leaves">

            <section className="hod-page-banner leave-banner">
                <div>
                    <span>STAFF MANAGEMENT</span>
                    <h1>Leave Approvals</h1>
                    <p>Review teacher leave applications and update their status.</p>
                </div>
                <div className="hod-banner-icon">◷</div>
            </section>

            <section className="dashboard-section">
                <div className="stats-grid">
                    <div className="stat-card hod-stat orange">
                        <div className="hod-big-icon orange">◷</div>
                        <p>Pending Requests</p>
                        <h2>{pending}</h2>
                        <span>Awaiting your response</span>
                    </div>
                    <div className="stat-card hod-stat green">
                        <div className="hod-big-icon green">✓</div>
                        <p>Approved</p>
                        <h2>{approved}</h2>
                        <span>Approved applications</span>
                    </div>
                    <div className="stat-card hod-stat pink">
                        <div className="hod-big-icon pink">×</div>
                        <p>Rejected</p>
                        <h2>{rejected}</h2>
                        <span>Rejected applications</span>
                    </div>
                </div>
            </section>

            <section className="dashboard-section hod-panel">
                <div className="hod-section-title">
                    <div>
                        <h2>Teacher Leave Applications</h2>
                        <p>Review application details and take action.</p>
                    </div>
                    <button className="hod-refresh" onClick={fetchLeaves}>
                        ↻ Refresh
                    </button>
                </div>

                <div className="hod-filters">
                    <select value={filter} onChange={e => setFilter(e.target.value)}>
                        <option>All</option>
                        <option>Pending</option>
                        <option>Approved</option>
                        <option>Rejected</option>
                    </select>
                </div>

                {message && <p className="hod-message">{message}</p>}

                {loading ? <p className="hod-message">Loading leave applications...</p> :
                    filtered.length === 0 ? (
                        <div className="hod-empty-card">
                            <div>◷</div>
                            <h3>No leave applications found</h3>
                            <p>There are no applications in this category.</p>
                        </div>
                    ) : (
                        <div className="hod-leave-grid">
                            {filtered.map(leave => (
                                <div className="hod-leave-card" key={leave._id}>
                                    <div className="hod-leave-top">
                                        <div>
                                            <h3>{leave.teacherId?.fullName || 'Teacher'}</h3>
                                            <p>{leave.teacherId?.email || '--'}</p>
                                        </div>
                                        <span className={`hod-status ${
                                            leave.status === 'Approved' ? 'approved' :
                                            leave.status === 'Rejected' ? 'rejected' : 'pending'
                                        }`}>
                                            {leave.status}
                                        </span>
                                    </div>

                                    <div className="hod-leave-details">
                                        <div>
                                            <span>Leave Type</span>
                                            <strong>{leave.leaveType}</strong>
                                        </div>
                                        <div>
                                            <span>From</span>
                                            <strong>{leave.fromDate}</strong>
                                        </div>
                                        <div>
                                            <span>To</span>
                                            <strong>{leave.toDate}</strong>
                                        </div>
                                    </div>

                                    <div className="hod-reason">
                                        <span>Reason</span>
                                        <p>{leave.reason}</p>
                                    </div>

                                    {leave.status === 'Pending' && (
                                        <div className="hod-form-actions">
                                            <button className="hod-approve-btn"
                                                onClick={() => updateStatus(leave._id, 'Approved')}>
                                                ✓ Approve
                                            </button>
                                            <button className="hod-reject-btn"
                                                onClick={() => updateStatus(leave._id, 'Rejected')}>
                                                ✕ Reject
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )
                }
            </section>

        </HODLayout>
    );
}

export default HODLeaves;
