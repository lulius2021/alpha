import { useEffect, useState } from 'react';
import {
  clearStravaConnection,
  exchangeAuthorizationCode,
  fetchActivities,
  fetchAthlete,
  getAuthorizeUrl,
  isStravaConnected,
  StravaNotConnectedError,
  type StravaActivity,
  type StravaAthlete,
} from '../lib/strava';

const activityTypeLabels: Record<string, string> = {
  Run: 'Lauf',
  Ride: 'Radtour',
  Swim: 'Schwimmen',
  Hike: 'Wanderung',
  Walk: 'Spaziergang',
  WeightTraining: 'Krafttraining',
};

function formatDistance(meters: number): string {
  return `${(meters / 1000).toFixed(2)} km`;
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
}

function formatPace(metersPerSecond: number): string {
  if (!metersPerSecond) return '-';
  const minPerKm = 1000 / metersPerSecond / 60;
  const min = Math.floor(minPerKm);
  const sec = Math.round((minPerKm - min) * 60);
  return `${min}:${sec.toString().padStart(2, '0')} min/km`;
}

export default function Strava() {
  const [connected, setConnected] = useState(isStravaConnected());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [athlete, setAthlete] = useState<StravaAthlete | null>(null);
  const [activities, setActivities] = useState<StravaActivity[]>([]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [athleteData, activitiesData] = await Promise.all([fetchAthlete(), fetchActivities(30)]);
      setAthlete(athleteData);
      setActivities(activitiesData);
      setConnected(true);
    } catch (err) {
      if (err instanceof StravaNotConnectedError) {
        setConnected(false);
      } else {
        setError(err instanceof Error ? err.message : 'Unbekannter Fehler');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const url = new URL(window.location.href);
    const code = url.searchParams.get('code');
    const authError = url.searchParams.get('error');

    if (code) {
      url.searchParams.delete('code');
      url.searchParams.delete('scope');
      url.searchParams.delete('state');
      window.history.replaceState({}, '', url.toString());

      exchangeAuthorizationCode(code)
        .then(() => loadData())
        .catch((err) => {
          setError(err instanceof Error ? err.message : 'Code-Austausch fehlgeschlagen');
          setLoading(false);
        });
      return;
    }

    if (authError) {
      url.searchParams.delete('error');
      window.history.replaceState({}, '', url.toString());
      queueMicrotask(() => setError('Verbindung mit Strava wurde abgelehnt.'));
      return;
    }

    if (isStravaConnected()) {
      queueMicrotask(() => loadData());
    }
  }, []);

  const handleConnect = () => {
    const redirectUri = window.location.origin + window.location.pathname;
    window.location.href = getAuthorizeUrl(redirectUri);
  };

  const handleDisconnect = () => {
    clearStravaConnection();
    setConnected(false);
    setAthlete(null);
    setActivities([]);
  };

  const totalDistance = activities.reduce((sum, a) => sum + a.distance, 0);
  const totalMovingTime = activities.reduce((sum, a) => sum + a.moving_time, 0);
  const totalElevation = activities.reduce((sum, a) => sum + a.total_elevation_gain, 0);

  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">Strava</h1>
      </div>

      {!connected && (
        <div className="section">
          <p style={{ color: '#9ca3af', marginBottom: 16 }}>
            Verbinde dein Strava-Konto, um deine Aktivitäten hier zu sehen.
          </p>
          <button className="btn-primary" onClick={handleConnect} disabled={loading}>
            {loading ? 'Verbinde...' : 'Mit Strava verbinden'}
          </button>
          <p style={{ color: '#6b7280', fontSize: '0.8rem', marginTop: 12 }}>
            Falls Strava einen Fehler zur Rückruf-Domain meldet: Unter{' '}
            <em>strava.com/settings/api</em> die "Autorisierungs-Rückruf-Domain" auf{' '}
            <code>{window.location.hostname}</code> setzen.
          </p>
        </div>
      )}

      {error && (
        <div className="section">
          <p style={{ color: '#f87171' }}>{error}</p>
        </div>
      )}

      {connected && (
        <>
          <div className="section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              {athlete && (
                <p style={{ color: '#e5e7eb', margin: 0 }}>
                  Verbunden als <strong>{athlete.firstname} {athlete.lastname}</strong>
                </p>
              )}
            </div>
            <button className="btn-secondary" onClick={handleDisconnect}>Trennen</button>
          </div>

          <div className="section">
            <h2 className="section-title">Letzte 30 Aktivitäten</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-card-value">{activities.length}</div>
                <div className="stat-card-label">Aktivitäten</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-value">{formatDistance(totalDistance)}</div>
                <div className="stat-card-label">Distanz gesamt</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-value">{formatDuration(totalMovingTime)}</div>
                <div className="stat-card-label">Zeit gesamt</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-value">{Math.round(totalElevation)} m</div>
                <div className="stat-card-label">Höhenmeter</div>
              </div>
            </div>
          </div>

          <div className="section">
            <h2 className="section-title">Aktivitäten</h2>
            {loading && <p style={{ color: '#9ca3af' }}>Lade...</p>}
            {!loading && activities.length === 0 && (
              <p style={{ color: '#9ca3af' }}>Keine Aktivitäten gefunden.</p>
            )}
            <div className="history-list">
              {activities.map((a) => (
                <div key={a.id} className="history-row">
                  <div className="history-module">{activityTypeLabels[a.type] ?? a.type}</div>
                  <div className="history-score">{a.name}</div>
                  <div className="history-xp">{formatDistance(a.distance)}</div>
                  <div className="history-xp">{formatDuration(a.moving_time)}</div>
                  <div className="history-xp">{formatPace(a.average_speed)}</div>
                  <div className="history-date">
                    {new Date(a.start_date_local).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
