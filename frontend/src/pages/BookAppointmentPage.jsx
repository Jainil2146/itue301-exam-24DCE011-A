import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedNo, setBookedNo] = useState('');

  useEffect(() => {
    let active = true;
    const fetchDoctors = async () => {
      setLoadingDoctors(true);
      try {
        const res = await api.get('/doctors');
        if (!active) return;
        const list = res.data.doctors || [];
        setDoctors(list);
        const firstAvailable = list.find((d) => d.isAvailable) || list[0];
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        if (active) {
          setError('Unable to load doctors list. Please refresh and try again.');
        }
      } finally {
        if (active) setLoadingDoctors(false);
      }
    };

    fetchDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Derive payable fee during render from selected doctor and visit type
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedNo('');
    setSubmitting(true);

    try {
      const res = await api.post(
        '/appointments',
        { doctorId, date, timeSlot, visitType },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setBookedNo(res.data.appointment?.appointmentNo || 'Confirmed');
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(
        err.response?.data?.message ||
          'Failed to book appointment. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: '580px', margin: '0 auto' }}>
      <h1 className="page-title">Book an Appointment</h1>
      <p className="page-subtitle">
        Select a doctor, date, time slot, and visit type. Video visits receive a 20% discount.
      </p>

      {loadingDoctors ? (
        <div className="loading-banner">Loading available doctors…</div>
      ) : (
        <form onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}
          {bookedNo && (
            <div className="alert alert-success">
              Appointment booked successfully! Your appointment number is{' '}
              <strong>{bookedNo}</strong>.
            </div>
          )}

          <div className="form-group">
            <label htmlFor="doctor">Doctor</label>
            <select
              id="doctor"
              className="form-control"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              required
            >
              <option value="" disabled>
                Select a doctor
              </option>
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                  {!doc.isAvailable ? ' [Unavailable]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              className="form-control"
              value={date}
              min={getTodayDateString()}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="timeSlot">Time Slot</label>
            <select
              id="timeSlot"
              className="form-control"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              required
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="visitType">Visit Type</label>
            <select
              id="visitType"
              className="form-control"
              value={visitType}
              onChange={(e) => setVisitType(e.target.value)}
              required
            >
              <option value="in-person">In-Person</option>
              <option value="video">Video (20% off)</option>
            </select>
          </div>

          <div className="fee-box">
            Payable fee: ₹{payableFee !== null ? payableFee : '—'}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting || !doctorId}
          >
            {submitting ? 'Booking appointment…' : 'Confirm Booking'}
          </button>
        </form>
      )}
    </div>
  );
}
