import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const STATUS_FILTERS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let active = true;

    const fetchParcels = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        const data = await res.json();
        if (!res.ok) {
          throw new Error(
            data.message || 'Failed to load parcels. Please try again.'
          );
        }

        if (active) {
          setParcels(data.parcels || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || 'Failed to load parcels. Please try again.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    setError('');
    try {
      const res = await fetch(
        `${API_URL}/api/v1/parcels/${target._id}/cancel`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to cancel parcel');
      }

      // Update affected parcel in React state without refetching the collection
      const updated = data.parcel;
      setParcels((prev) =>
        prev.map((p) => (p._id === updated._id ? updated : p))
      );
    } catch (err) {
      setError(err.message || 'Unable to cancel parcel');
    }
  };

  // Client-side summary counts & filtering on already-fetched array
  const totalCount = parcels.length;
  const bookedCount = parcels.filter((p) => p.status === 'booked').length;
  const inTransitCount = parcels.filter((p) => p.status === 'in-transit').length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  const filteredParcels = parcels.filter((parcel) => {
    const matchesStatus =
      statusFilter === 'All' || parcel.status === statusFilter;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      (parcel.trackingId && parcel.trackingId.toLowerCase().includes(query));
    return matchesStatus && matchesSearch;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Parcels</h1>
          <p>Monitor live shipment statuses, filter dispatches, and manage bookings</p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + Book Parcel
        </Link>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Shipments</div>
          <div className="kpi-value tabular">{totalCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Booked</div>
          <div className="kpi-value tabular" style={{ color: '#1d4ed8' }}>{bookedCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">In-Transit</div>
          <div className="kpi-value tabular" style={{ color: '#c2410c' }}>{inTransitCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Delivered</div>
          <div className="kpi-value tabular" style={{ color: '#15803d' }}>{deliveredCount}</div>
        </div>
      </div>

      <div className="toolbar">
        <div className="filter-bar">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`filter-btn ${statusFilter === filter ? 'active' : ''}`}
              onClick={() => setStatusFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        <input
          type="search"
          className="form-control search-input"
          placeholder="Search by Tracking ID..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search by Tracking ID"
        />
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-state">Loading your shipments...</div>
      ) : filteredParcels.length === 0 ? (
        <div className="empty-state">
          <p>
            {parcels.length === 0
              ? 'You have not booked any parcels yet.'
              : 'No shipments match your current filter or tracking ID search.'}
          </p>
        </div>
      ) : (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              originHub={parcel.originHubId}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
