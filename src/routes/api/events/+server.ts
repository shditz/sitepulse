import { json, type RequestHandler } from '@sveltejs/kit';
import { getDatabase } from '$lib/server/db';
import type { IngestEventPayload } from '$lib/types';

export const POST: RequestHandler = async ({ request }) => {
	let body: IngestEventPayload;

	try {
		body = await request.json();
	} catch {
		return json({ error: 'Malformed JSON payload' }, { status: 400 });
	}

	if (!body || typeof body !== 'object') {
		return json({ error: 'Payload must be a JSON object' }, { status: 400 });
	}

	const type = (typeof body.type === 'string' && body.type.trim()) ? body.type.trim() : 'page_view';
	const path = (typeof body.path === 'string') ? body.path.trim() : '';
	const visitor_id = (typeof body.visitor_id === 'string') ? body.visitor_id.trim() : '';
	const referrer = (typeof body.referrer === 'string' && body.referrer.trim()) ? body.referrer.trim() : null;

	if (!path) {
		return json({ error: 'Field "path" is required and cannot be empty' }, { status: 400 });
	}

	if (path.length > 500) {
		return json({ error: 'Field "path" exceeds maximum length of 500 characters' }, { status: 400 });
	}

	if (!visitor_id) {
		return json({ error: 'Field "visitor_id" is required and cannot be empty' }, { status: 400 });
	}

	if (visitor_id.length > 100) {
		return json({ error: 'Field "visitor_id" exceeds maximum length of 100 characters' }, { status: 400 });
	}

	if (type.length > 50) {
		return json({ error: 'Field "type" exceeds maximum length of 50 characters' }, { status: 400 });
	}

	if (referrer && referrer.length > 500) {
		return json({ error: 'Field "referrer" exceeds maximum length of 500 characters' }, { status: 400 });
	}

	try {
		const db = getDatabase();
		const stmt = db.prepare(`
			INSERT INTO events (type, path, visitor_id, referrer, created_at)
			VALUES (?, ?, ?, ?, strftime('%Y-%m-%d %H:%M:%S', 'now'))
		`);

		const result = stmt.run(type, path, visitor_id, referrer);

		return json({ success: true, id: Number(result.lastInsertRowid) }, { status: 201 });
	} catch {
		return json({ error: 'Failed to record event' }, { status: 500 });
	}
};
