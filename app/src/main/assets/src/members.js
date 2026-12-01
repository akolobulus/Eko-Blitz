import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../supabase-config.js';

const MEMBER_COUNT_UNAVAILABLE = 'Member count unavailable';

export class MembersManager {
	constructor() {
		this.client = null;
		this.mode = 'signup';
		this.form = document.getElementById('member-form');
		this.emailInput = document.getElementById('member-email');
		this.passwordInput = document.getElementById('member-password');
		this.status = document.getElementById('member-status');
		this.submitButton = document.getElementById('member-submit');
		this.title = document.getElementById('member-form-title');
	}

	async init() {
		document.getElementById('btn-members')?.addEventListener('click', () => this.open());
		document.getElementById('btn-close-members')?.addEventListener('click', () => this.close());
		document.getElementById('members-modal')?.addEventListener('click', event => {
			if (event.target === event.currentTarget) this.close();
		});
		document.addEventListener('keydown', event => {
			if (event.key === 'Escape' && !document.getElementById('members-modal')?.classList.contains('hidden')) this.close();
		});
		document.getElementById('member-mode-toggle')?.addEventListener('click', () => this.toggleMode());
		document.getElementById('member-signout')?.addEventListener('click', () => this.signOut());
		this.form?.addEventListener('submit', event => this.submit(event));

		if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
			this.setStatus('Membership signup is not configured yet.');
			this.setMemberCount(MEMBER_COUNT_UNAVAILABLE);
			return;
		}

		try {
			const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
			this.client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
			const { data: { session }, error } = await this.client.auth.getSession();
			if (error) throw error;
			this.renderSession(session);
			this.loadMemberCount();
			this.client.auth.onAuthStateChange((_event, nextSession) => this.renderSession(nextSession));
		} catch (error) {
			console.error('Could not initialize member accounts:', error);
			this.setStatus('Could not connect to member accounts. Please try again later.');
			this.setMemberCount(MEMBER_COUNT_UNAVAILABLE);
		}
	}

	open() {
		document.getElementById('members-modal')?.classList.remove('hidden');
		const target = document.getElementById('member-auth-form')?.classList.contains('hidden')
			? document.getElementById('btn-close-members')
			: this.emailInput;
		target?.focus();
	}

	close() {
		document.getElementById('members-modal')?.classList.add('hidden');
	}

	toggleMode() {
		this.mode = this.mode === 'signup' ? 'signin' : 'signup';
		const signingUp = this.mode === 'signup';
		this.title.textContent = signingUp ? 'CREATE YOUR ACCOUNT' : 'WELCOME BACK';
		this.submitButton.textContent = signingUp ? 'CREATE ACCOUNT' : 'SIGN IN';
		this.passwordInput.autocomplete = signingUp ? 'new-password' : 'current-password';
		document.getElementById('member-mode-toggle').textContent = signingUp
			? 'Already a member? Sign in'
			: 'New here? Create an account';
		this.setStatus('');
	}

	async submit(event) {
		event.preventDefault();
		if (!this.client) {
			this.setStatus('Membership signup is not configured yet.');
			return;
		}

		const email = this.emailInput.value.trim();
		const password = this.passwordInput.value;
		if (password.length < 6) {
			this.setStatus('Use a password with at least 6 characters.');
			return;
		}

		this.setBusy(true);
		this.setStatus(this.mode === 'signup' ? 'Creating your account…' : 'Signing in…');
		try {
			const result = this.mode === 'signup'
				? await this.client.auth.signUp({ email, password })
				: await this.client.auth.signInWithPassword({ email, password });
			if (result.error) throw result.error;

			if (this.mode === 'signup' && !result.data.session) {
				this.setStatus('Account created, but sign-in is waiting for email confirmation. Disable email confirmation in Supabase Auth to allow immediate sign-in.');
			} else {
				this.setStatus(this.mode === 'signup' ? 'Account created. You are signed in.' : 'You are signed in.');
				this.passwordInput.value = '';
			}
			this.loadMemberCount();
		} catch (error) {
			this.setStatus(error.message || 'Account request failed. Please try again.');
		} finally {
			this.setBusy(false);
		}
	}

	async signOut() {
		if (!this.client) return;
		try {
			const { error } = await this.client.auth.signOut();
			if (error) throw error;
			this.setStatus('You are signed out.');
		} catch (error) {
			this.setStatus(error.message || 'Could not sign out. Please try again.');
		}
	}

	async loadMemberCount() {
		if (!this.client) return;
		try {
			const { data, error } = await this.client.rpc('get_member_count');
			if (error) throw error;
			this.setMemberCount(`${Number(data).toLocaleString()} registered players`);
		} catch (error) {
			console.error('Could not load member count:', error);
			this.setMemberCount(MEMBER_COUNT_UNAVAILABLE);
		}
	}

	renderSession(session) {
		const signedIn = !!session?.user;
		document.getElementById('member-auth-form')?.classList.toggle('hidden', signedIn);
		document.getElementById('member-account')?.classList.toggle('hidden', !signedIn);
		document.getElementById('member-account-email').textContent = session?.user?.email || '';
		const launcher = document.getElementById('btn-members');
		if (launcher) launcher.textContent = signedIn ? 'MEMBER ACCOUNT' : 'JOIN / SIGN IN';
		if (signedIn) this.setStatus('Your account is signed in on this device.');
	}

	setMemberCount(text) {
		for (const id of ['member-count', 'member-count-copy']) {
			const count = document.getElementById(id);
			if (count) count.textContent = text;
		}
	}

	setStatus(message) {
		if (this.status) this.status.textContent = message;
	}

	setBusy(busy) {
		this.submitButton.disabled = busy;
		this.submitButton.textContent = busy ? 'PLEASE WAIT…' : (this.mode === 'signup' ? 'CREATE ACCOUNT' : 'SIGN IN');
		const modeToggle = document.getElementById('member-mode-toggle');
		if (modeToggle) modeToggle.disabled = busy;
	}
}
