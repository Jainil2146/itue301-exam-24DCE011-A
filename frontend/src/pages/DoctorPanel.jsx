import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DoctorPanel() {
  const { user, role } = useAuth();

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  return (
    <div className="card">
      <h1 className="page-title">Doctor Panel</h1>
      <p className="page-subtitle">
        Welcome, {user?.name || 'Doctor'}. Manage patient visit progression and availability.
      </p>

      <div className="doctor-panel-grid">
        <div className="panel-box">
          <h3>Appointment Status Updates</h3>
          <p style={{ color: 'var(--muted)', marginBottom: 0 }}>
            Placeholder for advancing patient appointments along the visit workflow:
            booked → checked-in → in-consultation → completed.
          </p>
        </div>
        <div className="panel-box">
          <h3>Availability Controls</h3>
          <p style={{ color: 'var(--muted)', marginBottom: 0 }}>
            Use <code>PATCH /api/v1/doctors/:id</code> to toggle availability and
            invalidate the cached doctor list.
          </p>
        </div>
      </div>
    </div>
  );
}
