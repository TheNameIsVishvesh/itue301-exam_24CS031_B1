const STATUS_COLORS = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8' },
  'in-transit': { backgroundColor: '#ffedd5', color: '#c2410c' },
  'out-for-delivery': { backgroundColor: '#f3e8ff', color: '#7e22ce' },
  delivered: { backgroundColor: '#dcfce7', color: '#15803d' },
  cancelled: { backgroundColor: '#fee2e2', color: '#b91c1c' },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  originHub,
  onCancel,
}) {
  const badgeStyle = STATUS_COLORS[status] || {
    backgroundColor: '#f1f5f9',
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
        <div className="parcel-badges">
          <span className="badge" style={badgeStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-details">
        <div>
          <span>Destination</span>
          <strong>{destinationCity}</strong>
        </div>
        <div>
          <span>Origin Hub</span>
          <strong>
            {originHub?.city ? `${originHub.city}` : 'Central Hub'}
          </strong>
        </div>
        <div>
          <span>Weight &amp; Service</span>
          <strong className="tabular" style={{ textTransform: 'capitalize' }}>
            {weightKg} kg · {serviceType}
          </strong>
        </div>
        <div>
          <span>Total Charge</span>
          <strong className="tabular">₹{charge}</strong>
        </div>
      </div>

      {status === 'booked' && onCancel && (
        <button
          type="button"
          className="btn btn-outline-danger"
          style={{ width: '100%' }}
          onClick={() => onCancel(trackingId)}
        >
          Cancel Shipment
        </button>
      )}
    </div>
  );
}
