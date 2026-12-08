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
        `Parcel ${data.parcel.trackingId} transitioned to "${data.parcel.status}".`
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
        `Hub "${data.hub.name}" set to ${
          data.hub.isOperational ? 'Operational' : 'Inactive'
        }. Hub cache invalidated.`
      );
    } catch (err) {
      setHubError(err.message || 'Hub update failed');
    }
  };

  const operationalCount = hubs.filter((h) => h.isOperational).length;
  const inactiveCount = hubs.length - operationalCount;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Agent Shipment &amp; Hub Management</h1>
          <p>Advance parcel delivery milestones and control regional hub availability</p>
        </div>
      </div>

      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="kpi-card">
          <div className="kpi-label">Total Hubs</div>
          <div className="kpi-value tabular">{hubs.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Operational Hubs</div>
          <div className="kpi-value tabular" style={{ color: '#15803d' }}>
            {operationalCount}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Inactive Hubs</div>
          <div className="kpi-value tabular" style={{ color: '#b91c1c' }}>
            {inactiveCount}
          </div>
        </div>
      </div>

      <div className="agent-grid">
        <div className="card">
          <h2 style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            Parcel Status Progression
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '0.85rem' }}>
            Enforced sequential workflow:
          </p>

          <div className="progression-bar">
            <span className="progression-step">booked</span>
            <span>→</span>
            <span className="progression-step">in-transit</span>
            <span>→</span>
            <span className="progression-step">out-for-delivery</span>
            <span>→</span>
            <span className="progression-step">delivered</span>
          </div>

          {statusError && <div className="alert alert-error">{statusError}</div>}
          {statusMessage && (
            <div className="alert alert-success">{statusMessage}</div>
          )}

          <form onSubmit={handleStatusUpdate}>
            <div className="form-group">
              <label htmlFor="parcelId">Tracking ID or Parcel ObjectId</label>
              <input
                id="parcelId"
                type="text"
                className="form-control"
                value={parcelId}
                onChange={(e) => setParcelId(e.target.value)}
                required
                placeholder="e.g., SP179671..."
              />
            </div>

            <div className="form-group">
              <label htmlFor="nextStatus">Target Stage</label>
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
              style={{ width: '100%' }}
              disabled={updatingStatus}
            >
              {updatingStatus ? 'Updating Stage...' : 'Advance Parcel Status'}
            </button>
          </form>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            Hub Operational Control
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Toggling a hub updates MongoDB Atlas and invalidates the 60s node-cache key.
          </p>

          {hubError && <div className="alert alert-error">{hubError}</div>}
          {hubMessage && <div className="alert alert-info">{hubMessage}</div>}

          {loadingHubs ? (
            <div className="loading-state">Loading hubs...</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              {hubs.map((hub) => (
                <div key={hub._id} className="hub-row">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>
                      <span
                        className={`status-dot ${
                          hub.isOperational ? 'online' : 'offline'
                        }`}
                      />
                      {hub.name}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {hub.city} · Pincode {hub.pincode} ·{' '}
                      <strong>
                        {hub.isOperational ? 'Operational' : 'Inactive'}
                      </strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn ${
                      hub.isOperational ? 'btn-outline-danger' : 'btn-primary'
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
