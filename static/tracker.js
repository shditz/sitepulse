(function () {
	'use strict';

	var script = document.currentScript;
	var endpoint = (script && script.getAttribute('data-api')) || '/api/events';

	function getVisitorId() {
		var storageKey = 'sp_visitor_id';
		var id = null;
		try {
			id = localStorage.getItem(storageKey);
			if (!id) {
				id = 'v_' + Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
				localStorage.setItem(storageKey, id);
			}
		} catch (e) {
			id = 'anon_' + Math.random().toString(36).slice(2, 11);
		}
		return id;
	}

	function sendPageView() {
		var payload = JSON.stringify({
			type: 'page_view',
			path: window.location.pathname || '/',
			visitor_id: getVisitorId(),
			referrer: document.referrer || null
		});

		if (navigator.sendBeacon) {
			navigator.sendBeacon(endpoint, new Blob([payload], { type: 'application/json' }));
		} else {
			fetch(endpoint, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: payload,
				keepalive: true
			}).catch(function () {});
		}
	}

	if (document.readyState === 'complete') {
		sendPageView();
	} else {
		window.addEventListener('load', sendPageView);
	}

	var lastPath = window.location.pathname;
	function handlePathChange() {
		if (window.location.pathname !== lastPath) {
			lastPath = window.location.pathname;
			sendPageView();
		}
	}

	window.addEventListener('popstate', handlePathChange);

	if (window.history && window.history.pushState) {
		var originalPushState = window.history.pushState;
		window.history.pushState = function () {
			originalPushState.apply(this, arguments);
			handlePathChange();
		};
	}
})();
