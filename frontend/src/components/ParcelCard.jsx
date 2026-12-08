const STATUS_COLORS = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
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
  const badgeColor = STATUS_COLORS[status] || 'grey';

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="parcel-label">Tracking ID</span>
          <h3 className="parcel-tracking">{trackingId}</h3>
        </div>
        <div className="parcel-badges">
          {serviceType === 'express' && <span className="badge badge-express">EXPRESS</span>}
          <span className={`badge badge-${badgeColor}`}>{status}</span>
        </div>
      </div>

      <div className="parcel-details">
        <div className="parcel-detail-item">
          <span className="parcel-label">Destination</span>
          <span className="parcel-value">{destinationCity}</span>
        </div>
        <div className="parcel-detail-item">
          <span className="parcel-label">Weight</span>
          <span className="parcel-value">{weightKg} kg</span>
        </div>
        <div className="parcel-detail-item">
          <span className="parcel-label">Service</span>
          <span className="parcel-value">{serviceType}</span>
        </div>
        <div className="parcel-detail-item">
          <span className="parcel-label">Charge</span>
          <span className="parcel-value">Rs. {charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            onClick={() => onCancel(trackingId)}
            className="btn btn-danger btn-sm"
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
