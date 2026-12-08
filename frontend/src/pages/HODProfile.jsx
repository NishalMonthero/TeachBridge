
import HODLayout from './HODLayout';

function HODProfile() {
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    return (
        <HODLayout title="My Profile" active="/hod-profile">

            <section className="hod-page-banner profile-banner">
                <div>
                    <span>ACCOUNT INFORMATION</span>
                    <h1>My Profile</h1>
                    <p>View your TeachBridge HOD account information.</p>
                </div>
                <div className="hod-banner-icon">◎</div>
            </section>

            <section className="hod-profile-card">
                <div className="hod-profile-top">
                    <div className="hod-profile-avatar">
                        {user?.fullName?.charAt(0).toUpperCase() || 'H'}
                    </div>
                    <div>
                        <h2>{user?.fullName || 'HOD'}</h2>
                        <p>Head of Department</p>
                        <span className="hod-profile-badge">HOD Account</span>
                    </div>
                </div>

                <div className="hod-profile-details">
                    <div>
                        <span>Full Name</span>
                        <strong>{user?.fullName || '--'}</strong>
                    </div>
                    <div>
                        <span>Email Address</span>
                        <strong>{user?.email || '--'}</strong>
                    </div>
                    <div>
                        <span>Role</span>
                        <strong>Head of Department</strong>
                    </div>
                    <div>
                        <span>Account Status</span>
                        <strong className="hod-account-active">Active</strong>
                    </div>
                </div>
            </section>

        </HODLayout>
    );
}

export default HODProfile;
