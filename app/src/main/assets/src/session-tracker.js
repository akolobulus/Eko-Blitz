const SESSION_START_URL = 'https://api.mavuly.com/api/v1/hackathon/sdk/session-start';
const HEARTBEAT_URL = 'https://api.mavuly.com/api/v1/hackathon/sdk/heartbeat';
const APP_KEY = 'pk_live_cb87b4fd7be29ea217fe2d9c37dd7963';
const DEVICE_ID_STORAGE_KEY = 'eko-blitz-device-id-v1';
const HEARTBEAT_INTERVAL_MS = 45_000;

function createDeviceId() {
	const bytes = new Uint8Array(16);
	window.crypto.getRandomValues(bytes);
	bytes[6] = (bytes[6] & 0x0f) | 0x40;
	bytes[8] = (bytes[8] & 0x3f) | 0x80;
	const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
	return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function getDeviceId() {
	const storedId = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY);
	if (storedId) return storedId;

	const deviceId = createDeviceId();
	window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, deviceId);
	return deviceId;
}

export class SessionTracker {
	constructor() {
		this.deviceId = null;
		this.sessionId = null;
		this.requestInFlight = false;
		this.heartbeatTimer = null;
	}

	start() {
		try {
			this.deviceId = getDeviceId();
		} catch (error) {
			console.error('Could not create or save a persistent session device ID:', error);
			return;
		}

		window.__ekoSessionTrackerStarted = true;
		void this.startSession();
		this.heartbeatTimer = window.setInterval(() => {
			if (this.sessionId) {
				void this.sendHeartbeat();
			} else {
				void this.startSession();
			}
		}, HEARTBEAT_INTERVAL_MS);
	}

	async startSession() {
		if (this.requestInFlight || !this.deviceId) return;
		this.requestInFlight = true;

		try {
			const response = await fetch(SESSION_START_URL, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ appKey: APP_KEY, deviceId: this.deviceId })
			});
			if (!response.ok) throw new Error(`Session start returned HTTP ${response.status}.`);

			const result = await response.json();
			if (result.status !== 'ok' || typeof result.sessionId !== 'string' || !result.sessionId) {
				throw new Error('Session start response was missing a valid session ID.');
			}
			this.sessionId = result.sessionId;
		} catch (error) {
			console.warn('Could not start the app usage session; it will retry later:', error);
		} finally {
			this.requestInFlight = false;
		}
	}

	async sendHeartbeat() {
		if (this.requestInFlight || !this.sessionId) return;
		this.requestInFlight = true;

		try {
			const response = await fetch(HEARTBEAT_URL, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ sessionId: this.sessionId })
			});
			if (!response.ok) throw new Error(`Session heartbeat returned HTTP ${response.status}.`);

			const result = await response.json();
			if (result.status !== 'ok' || typeof result.sessionId !== 'string' || !result.sessionId) {
				throw new Error('Session heartbeat response was missing a valid session ID.');
			}
			this.sessionId = result.sessionId;
		} catch (error) {
			console.warn('Could not send the app usage heartbeat; it will retry later:', error);
		} finally {
			this.requestInFlight = false;
		}
	}
}
