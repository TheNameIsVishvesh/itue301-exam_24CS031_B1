import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [hubs, setHubs] = useState([]);
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [hubMessage, setHubMessage] = useState('');
  const [hubError, setHubError] = useState('');

  const fetchHubs = async () => {
    setLoadingHubs(true);
    setHubError('');
    try {
      const res = await fetch(`${API_URL}/api/v1/hubs`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to load hubs');
      }
      setHubs(data.hubs || []);
    } catch (err) {
      setHubError(err.message || 'Unable to fetch hubs');
    } finally {
      setLoadingHubs(false);
    }
  };

  useEffect(() => {
    fetchHubs();
  }, []);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setStatusMessage('');
    setStatusError('');
    setUpdatingStatus(true);

    try {
      const res = await fetch(
        `${API_URL}/api/v1/parcels/${parcelId.trim()}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update parcel status');
      }

      setStatusMessage(
        `Parcel ${data.parcel.trackingId} updated to "${data.parcel.status}".`
      );
      setParcelId('');
    } catch (err) {
      setStatusError(err.message || 'Status update failed');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleToggleHub = async (hub) => {
    setHubMessage('');
    setHubError('');
    try {
      const res = await fetch(`${API_URL}/api/v1/hubs/${hub._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isOperational: !hub.isOperational }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update hub');
      }

      setHubs((prev) =>
        prev.map((h) => (h._id === data.hub._id ? data.hub : h))
      );
      setHubMessage(
        `Hub "${data.hub.name}" is now ${
          data.hub.isOperational ? 'Operational' : 'Inactive'
        }. Cache invalidated.`
      );
    } catch (err) {
      setHubError(err.message || 'Hub update failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Agent Operations Panel</h1>
        <p>Advance parcel delivery stages and manage hub operational status</p>
      </div>

      <div className="agent-grid">
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
            Update Parcel Status
          </h2>

          {statusError && <div className="alert alert-error">{statusError}</div>}
          {statusMessage && (
            <div className="alert alert-success">{statusMessage}</div>
          )}

          <form onSubmit={handleStatusUpdate}>
            <div className="form-group">
              <label htmlFor="parcelId">Parcel ID or Tracking ID</label>
              <input
                id="parcelId"
                type="text"
                className="form-control"
                value={parcelId}
                onChange={(e) => setParcelId(e.target.value)}
                required
                placeholder="e.g., SP173... or MongoDB ObjectId"
              />
            </div>

            <div className="form-group">
              <label htmlFor="nextStatus">Next Status</label>
              <select
                id="nextStatus"
                className="form-control"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
              >
                <option value="in-transit">in-transit</option>
                <option value="out-for-delivery">out-for-delivery</option>
                <option value="delivered">delivered</option>
              </select>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={updatingStatus}
            >
              {updatingStatus ? 'Updating...' : 'Update Status'}
            </button>
          </form>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
            Hub Operational Control
          </h2>

          {hubError && <div className="alert alert-error">{hubError}</div>}
          {hubMessage && <div className="alert alert-info">{hubMessage}</div>}

          {loadingHubs ? (
            <div className="loading-state">Loading hubs...</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {hubs.map((hub) => (
                <div
                  key={hub._id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.75rem',
                    border: '1px solid var(--border)',
                    borderRadius: '6px',
                  }}
                >
                  <div>
                    <strong>{hub.name}</strong>
                    <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                      {hub.city} – {hub.pincode}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn ${
                      hub.isOperational ? 'btn-danger' : 'btn-primary'
                    }`}
                    onClick={() => handleToggleHub(hub)}
                  >
                    {hub.isOperational ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
