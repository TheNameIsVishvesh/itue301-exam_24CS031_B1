import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [loadingHubs, setLoadingHubs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchHubs = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/hubs`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load hubs');
        }
        if (active) {
          const list = data.hubs || [];
          setHubs(list);
          const firstOperational = list.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          } else if (list.length > 0) {
            setOriginHubId(list[0]._id);
          }
        }
      } catch (err) {
        if (active) setError(err.message || 'Could not fetch origin hubs');
      } finally {
        if (active) setLoadingHubs(false);
      }
    };
    fetchHubs();
    return () => {
      active = false;
    };
  }, []);

  // Calculate live estimated charge during rendering (not in separate state)
  const numericWeight = Number(weightKg);
  const baseCharge = numericWeight > 0 ? 50 + 20 * numericWeight : 0;
  const expressSurcharge =
    numericWeight > 0 && serviceType === 'express'
      ? Math.round(baseCharge * 0.5)
      : 0;
  const estimatedCharge =
    numericWeight > 0
      ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge)
      : 0;

  const selectedHub = hubs.find((h) => h._id === originHubId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedParcel(null);
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to book parcel');
      }

      setBookedParcel(data.parcel);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      setError(err.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Book a Parcel</h1>
          <p>Schedule a courier pickup from an operational SwiftParcel dispatch hub</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {bookedParcel && (
        <div className="alert alert-success">
          <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>
            Shipment Confirmed
          </div>
          <div>
            Tracking ID:{' '}
            <strong className="tracking-id" style={{ fontSize: '1.05rem', color: '#166534' }}>
              {bookedParcel.trackingId}
            </strong>{' '}
            · Destination: <strong>{bookedParcel.destinationCity}</strong> · Final Charge:{' '}
            <strong className="tabular">₹{bookedParcel.charge}</strong>
          </div>
        </div>
      )}

      <div className="booking-layout">
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="originHubId">Origin Dispatch Hub</label>
              <select
                id="originHubId"
                className="form-control"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={loadingHubs}
                required
              >
                {loadingHubs ? (
                  <option value="">Loading hubs...</option>
                ) : (
                  hubs.map((hub) => (
                    <option key={hub._id} value={hub._id}>
                      {hub.name} – {hub.city} ({hub.pincode})
                      {!hub.isOperational ? ' [Inactive]' : ''}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="destinationCity">Destination City</label>
              <input
                id="destinationCity"
                type="text"
                className="form-control"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                required
                placeholder="e.g., Bengaluru, Mumbai, Delhi"
              />
            </div>

            <div className="form-group">
              <label htmlFor="weightKg">Parcel Weight (kg) — 0.1 to 30 kg</label>
              <input
                id="weightKg"
                type="number"
                step="0.1"
                min="0.1"
                max="30"
                className="form-control tabular"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="serviceType">Service Tier</label>
              <div className="service-options" style={{ marginBottom: '0.5rem' }}>
                <button
                  type="button"
                  className={`service-option ${serviceType === 'standard' ? 'selected' : ''}`}
                  onClick={() => setServiceType('standard')}
                >
                  <strong>Standard Ground</strong>
                  <span>₹50 base + ₹20/kg</span>
                </button>
                <button
                  type="button"
                  className={`service-option ${serviceType === 'express' ? 'selected' : ''}`}
                  onClick={() => setServiceType('express')}
                >
                  <strong>Express Priority</strong>
                  <span>1.5× Standard rate</span>
                </button>
              </div>
              <select
                id="serviceType"
                className="form-control"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard (₹50 + ₹20/kg)</option>
                <option value="express">Express (1.5× Standard)</option>
              </select>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.72rem 1.25rem' }}
              disabled={submitting || loadingHubs}
            >
              {submitting ? 'Confirming Booking...' : 'Confirm & Book Shipment'}
            </button>
          </form>
        </div>

        <aside className="price-summary-card">
          <h3>Estimated Shipment Fare</h3>
          <div className="price-hero tabular">₹{estimatedCharge}</div>

          <div className="price-breakdown">
            <div className="price-row">
              <span>Origin Hub</span>
              <span>{selectedHub ? selectedHub.city : '—'}</span>
            </div>
            <div className="price-row">
              <span>Base + Weight Rate</span>
              <span className="tabular">₹{Math.round(baseCharge)}</span>
            </div>
            <div className="price-row">
              <span>Express Multiplier</span>
              <span className="tabular">
                {serviceType === 'express' ? `+₹${expressSurcharge} (1.5×)` : '₹0 (1.0×)'}
              </span>
            </div>
            <div className="price-row" style={{ color: '#94a3b8', fontSize: '0.78rem', marginTop: '0.35rem' }}>
              <span>Final charge is verified server-side upon booking.</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
