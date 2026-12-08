const STATUS_COLORS = {
  booked: { backgroundColor: '#dbeafe', color: '#1e40af' },
  'in-transit': { backgroundColor: '#fef3c7', color: '#92400e' },
  'out-for-delivery': { backgroundColor: '#ede9fe', color: '#5b21b6' },
  delivered: { backgroundColor: '#dcfce7', color: '#166534' },
  cancelled: { backgroundColor: '#fee2e2', color: '#991b1b' },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeStyle = STATUS_COLORS[status] || {
    backgroundColor: '#e2e8f0',
    color: '#334155',
  };

  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <div className="tracking-id">{trackingId}</div>
          {serviceType === 'express' && (
            <span className="express-tag">EXPRESS</span>
          )}
        </div>
        <span className="badge" style={badgeStyle}>
          {status}
        </span>
      </div>

      <div className="parcel-details">
        <div>
          <span>Destination</span>
          <strong>{destinationCity}</strong>
        </div>
        <div>
          <span>Weight</span>
          <strong>{weightKg} kg</strong>
        </div>
        <div>
          <span>Service</span>
          <strong style={{ textTransform: 'capitalize' }}>{serviceType}</strong>
        </div>
        <div>
          <span>Charge</span>
          <strong>₹{charge}</strong>
        </div>
      </div>

      {status === 'booked' && onCancel && (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onCancel(trackingId)}
        >
          Cancel Parcel
        </button>
      )}
    </div>
  );
}
