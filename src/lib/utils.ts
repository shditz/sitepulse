export function formatNumber(num: number): string {
	return new Intl.NumberFormat('en-US').format(num);
}

export function formatDuration(totalSeconds: number): string {
	if (isNaN(totalSeconds) || totalSeconds <= 0) {
		return '00:00';
	}

	const sec = Math.round(totalSeconds);
	const hours = Math.floor(sec / 3600);
	const minutes = Math.floor((sec % 3600) / 60);
	const seconds = sec % 60;

	const pad = (n: number) => n.toString().padStart(2, '0');

	if (hours > 0) {
		return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
	}
	return `${pad(minutes)}:${pad(seconds)}`;
}

export function formatPercentage(val: number): string {
	if (isNaN(val)) return '0%';
	return `${Math.round(val * 10) / 10}%`;
}

export function normalizeReferrer(ref: string | null | undefined): string {
	if (!ref || typeof ref !== 'string') {
		return 'Direct';
	}

	const trimmed = ref.trim();
	if (!trimmed || trimmed === '/' || trimmed === 'direct') {
		return 'Direct';
	}

	try {
		const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
		let host = url.hostname.toLowerCase();
		if (host.startsWith('www.')) {
			host = host.slice(4);
		}
		if (host.includes('google.')) return 'google.com';
		if (host.includes('bing.')) return 'bing.com';
		if (host.includes('duckduckgo.')) return 'duckduckgo.com';
		if (host === 't.co' || host.includes('twitter.') || host.includes('x.com')) return 'x.com';
		if (host.includes('linkedin.')) return 'linkedin.com';
		if (host.includes('reddit.')) return 'reddit.com';
		if (host.includes('github.')) return 'github.com';
		if (host.includes('youtube.')) return 'youtube.com';
		if (host.includes('news.ycombinator.com')) return 'news.ycombinator.com';
		return host || 'Direct';
	} catch {
		return trimmed.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0] || 'Direct';
	}
}
