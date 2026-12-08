const STATUS_COLOR_MAP = {
  booked: '#0f62fe',
  'checked-in': '#007d79',
  'in-consultation': '#e06b00',
  completed: '#198038',
  cancelled: '#6f7681',
};

function formatDateDDMMYYYY(dateInput) {
  if (!dateInput) return '—';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeColor = STATUS_COLOR_MAP[status] || '#6f7681';

  return (
    <article className="appointment-card">
      <div className="appointment-header">
        <span className="appointment-no">{appointmentNo}</span>
        <div className="badges-row">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span
            className="status-pill"
            style={{ backgroundColor: badgeColor }}
          >
            {status}
          </span>
        </div>
      </div>

      <h3 className="appointment-doctor">{doctorName}</h3>

      <div className="appointment-meta">
        <div>
          Date: <strong>{formatDateDDMMYYYY(date)}</strong>
        </div>
        <div>
          Time: <strong>{timeSlot}</strong>
        </div>
        <div>
          Visit: <strong>{visitType}</strong>
        </div>
        <div>
          Fee: <strong>₹{fee}</strong>
        </div>
      </div>

      <div className="appointment-footer">
        <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
          Status: {status}
        </span>
        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
