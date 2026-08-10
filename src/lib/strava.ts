const STRAVA_TOKEN_URL = 'https://www.strava.com/oauth/token';
const STRAVA_API_BASE = 'https://www.strava.com/api/v3';
const STORAGE_KEY = 'strava_tokens';

interface StoredTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // unix seconds
}

export class StravaNotConnectedError extends Error {
  constructor() {
    super('Strava ist nicht verbunden');
    this.name = 'StravaNotConnectedError';
  }
}

function loadStoredTokens(): StoredTokens | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredTokens;
  } catch {
    return null;
  }
}

function saveStoredTokens(tokens: StoredTokens) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
}

export function clearStravaConnection() {
  localStorage.removeItem(STORAGE_KEY);
}

export function isStravaConnected(): boolean {
  seedFromEnvRefreshToken();
  return loadStoredTokens() !== null;
}

function getClientCredentials() {
  const clientId = import.meta.env.VITE_STRAVA_CLIENT_ID;
  const clientSecret = import.meta.env.VITE_STRAVA_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error('VITE_STRAVA_CLIENT_ID / VITE_STRAVA_CLIENT_SECRET fehlen in .env.local');
  }
  return { clientId, clientSecret };
}

// Seeds the connection from a refresh token supplied via .env.local, so a
// first-time load doesn't need the manual authorize flow if that token
// already carries the activity:read scope.
function seedFromEnvRefreshToken() {
  if (loadStoredTokens()) return;
  const envRefreshToken = import.meta.env.VITE_STRAVA_REFRESH_TOKEN;
  if (!envRefreshToken) return;
  saveStoredTokens({ accessToken: '', refreshToken: envRefreshToken, expiresAt: 0 });
}

export function getAuthorizeUrl(redirectUri: string): string {
  const { clientId } = getClientCredentials();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    approval_prompt: 'auto',
    scope: 'read,activity:read_all',
  });
  return `https://www.strava.com/oauth/authorize?${params.toString()}`;
}

export async function exchangeAuthorizationCode(code: string): Promise<void> {
  const { clientId, clientSecret } = getClientCredentials();
  const res = await fetch(STRAVA_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
    }),
  });
  if (!res.ok) {
    throw new Error(`Code-Austausch fehlgeschlagen (${res.status})`);
  }
  const data = await res.json();
  saveStoredTokens({
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: data.expires_at,
  });
}

async function getAccessToken(): Promise<string> {
  seedFromEnvRefreshToken();
  const tokens = loadStoredTokens();
  if (!tokens) {
    throw new StravaNotConnectedError();
  }

  const now = Math.floor(Date.now() / 1000);
  if (tokens.accessToken && tokens.expiresAt > now + 60) {
    return tokens.accessToken;
  }

  const { clientId, clientSecret } = getClientCredentials();
  const res = await fetch(STRAVA_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'refresh_token',
      refresh_token: tokens.refreshToken,
    }),
  });
  if (!res.ok) {
    clearStravaConnection();
    throw new StravaNotConnectedError();
  }
  const data = await res.json();
  saveStoredTokens({
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: data.expires_at,
  });
  return data.access_token;
}

export interface StravaActivity {
  id: number;
  name: string;
  type: string;
  sport_type: string;
  distance: number; // meters
  moving_time: number; // seconds
  elapsed_time: number; // seconds
  total_elevation_gain: number; // meters
  start_date_local: string;
  average_speed: number; // m/s
  average_heartrate?: number;
}

export interface StravaAthlete {
  id: number;
  firstname: string;
  lastname: string;
  profile: string;
  city?: string;
  country?: string;
}

async function stravaFetch<T>(path: string): Promise<T> {
  const accessToken = await getAccessToken();
  const res = await fetch(`${STRAVA_API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (res.status === 401) {
    clearStravaConnection();
    throw new StravaNotConnectedError();
  }
  if (!res.ok) {
    throw new Error(`Strava-Anfrage fehlgeschlagen (${res.status})`);
  }
  return res.json();
}

export function fetchAthlete(): Promise<StravaAthlete> {
  return stravaFetch<StravaAthlete>('/athlete');
}

export function fetchActivities(perPage = 30): Promise<StravaActivity[]> {
  return stravaFetch<StravaActivity[]>(`/athlete/activities?per_page=${perPage}`);
}
