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
  const baseCharge =
    numericWeight > 0 ? 50 + 20 * numericWeight : 0;
  const estimatedCharge =
    numericWeight > 0
      ? Math.round(
          serviceType === 'express' ? baseCharge * 1.5 : baseCharge
        )
      : 0;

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
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="page-header">
        <h1>Book a Parcel</h1>
        <p>Schedule a courier pickup from an operational SwiftParcel hub</p>
      </div>

      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}

        {bookedParcel && (
          <div className="alert alert-success">
            <strong>Parcel Booked Successfully!</strong>
            <div style={{ marginTop: '0.35rem' }}>
              Tracking ID:{' '}
              <strong style={{ fontFamily: 'monospace', fontSize: '1.05rem' }}>
                {bookedParcel.trackingId}
              </strong>{' '}
              | Final Charge: <strong>₹{bookedParcel.charge}</strong>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="originHubId">Origin Hub</label>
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
            <label htmlFor="weightKg">Weight (kg) — 0.1 to 30 kg</label>
            <input
              id="weightKg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              className="form-control"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="serviceType">Service Type</label>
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

          <div className="estimate-box">
            <div>
              <div style={{ fontWeight: 600 }}>Estimated Charge</div>
              <small style={{ color: 'var(--muted)' }}>
                Rounded to nearest rupee
              </small>
            </div>
            <div className="estimate-amount">₹{estimatedCharge}</div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting || loadingHubs}
          >
            {submitting ? 'Booking Parcel...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
}
