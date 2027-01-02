/* SPDX-License-Identifier: GPL-3.0-only
 *
 * Copyright (C) 2022 ImmortalWrt.org
 * Copyright (C) 2026 Ser9ei
*/

'use strict';
'require form';
'require rpc';
'require ui';
'require poll';
'require view';
'require tools.widgets as widgets';
'require zerotier.status as zt';

const uiBuild = 'UI_BUILD_VERSION';

/* UI sizing and layout settings. Adjust these values only. */
const PEER_ALIAS_MAX_LENGTH = 64;
const PEER_PING_COUNT = 4;
const TOPOLOGY_LAYOUT = {
	svgNamespace: 'http://www.w3.org/2000/svg',
	aliasEditorRows: 1,
	aliasEditorMinHeight: '2.5em',
	peerCardRadius: 8,
	squareCardRadius: 3,
	peerTitleLeftOffset: 38,
	deviceIconSize: 24,
	deviceIconOffsetX: 6,
	deviceIconOffsetY: 5,
	networkIconSize: 32,
	networkIconOffsetX: 8,
	networkIconOffsetY: 8,
	networkTitleLeftOffset: 48,
	squareTitleLeftOffset: 16,
	localBadgeColor: '#527da5',
	networkBadgeColor: '#477d65',
	pingStatsRightOffset: 12,
	comfortableMaxPeers: 16,
	balancedMaxPeers: 32,
	nodeWidthComfortable: 300,
	nodeWidthBalanced: 280,
	nodeWidthCompact: 260,
	titleFontComfortable: 11,
	titleFontBalanced: 10,
	titleFontCompact: 9,
	detailFontComfortable: 13,
	detailFontBalanced: 12,
	detailFontCompact: 11,
	titleLineHeightComfortable: 14,
	titleLineHeightBalanced: 13,
	titleLineHeightCompact: 12,
	detailLineHeightComfortable: 16,
	detailLineHeightBalanced: 15,
	detailLineHeightCompact: 14,
	titleCharsComfortable: 36,
	titleCharsCompact: 34,
	peerTitleCharsWithRole: 25,
	detailCharsComfortable: 46,
	detailCharsCompact: 42,
	columnGap: 56,
	outerGap: 24,
	topOffset: 24,
	rowGap: 12,
	cardRadius: 8,
	cardBaseHeight: 34,
	cardTextTopOffset: 29,
	titleLeftOffset: 30,
	titleTopOffset: 22,
	detailLeftOffset: 16,
	dotOffsetX: 28,
	dotOffsetY: 27,
	dotRadius: 4,
	cardStrokeWidth: 1.5,
	linkStrokeWidth: 2,
	peerIpOffsetX: 30,
	roleBadgeTextBaselineOffset: 4,
	cardHoverStrokeWidth: 2.5,
	localTitleMaxChars: 34,
	localDetailMaxChars: 42,
	columnHeaderOffsetY: 19,
	columnHeaderFontIncrease: 4,
	svgBottomPadding: 28,
	cardMinHeightComfortable: 68,
	cardMinHeightCompact: 60,
	localCardMinHeightComfortable: 78,
	localCardMinHeightCompact: 66,
	roleBadgeHeight: 16,
	roleBadgeRight: 12,
	roleBadgeTop: 8,
	roleBadgeFont: 8,
	planetBadgeWidth: 58,
	leafBadgeWidth: 44,
	planetBadgeColor: '#7256a8',
	leafBadgeColor: '#2879b8',
	svgMinWidth: 760,
	pathFontSizeReduction: 2,
	pathCharsReduction: 12,
	peerIpLineHeightReduction: 2,
	networkIfaceGap: 4
};


const DEVICE_ICON_NAMES = [
	_('ZeroTier default'), _('Android'), _('Apple'), _('TV'),
	_('TV box / gadget'), _('Notebook'), _('Desktop'),
	_('WiFi'), _('Router'), _('Router'), _('Router'), _('NAS / Server')
];

function makeDeviceIcon(index, size) {
	const ns = 'http://www.w3.org/2000/svg';
	const svg = document.createElementNS(ns, 'svg');
	const n = Number.isInteger(Number(index)) && Number(index) >= 0 && Number(index) <= 11 ? Number(index) : 0;
	const dimension = size || 24;
	svg.setAttribute('viewBox', n === 0 ? '0 0 90 90' : '0 0 24 24');
	svg.setAttribute('width', dimension);
	svg.setAttribute('height', dimension);
	svg.setAttribute('aria-hidden', 'true');
	svg.style.display = 'block';
	svg.style.flex = '0 0 auto';

	if (n === 0) {
		const logo = document.createElementNS(ns, 'path');
		logo.setAttribute('fill', 'currentColor');
		logo.setAttribute('d', 'M80 11v3H46.5l.001 7.045C59.333 21.821 69.5 32.473 69.5 45.5S59.333 69.18 46.501 69.955L46.5 81h-3V69.955c-12.832-.775-23-11.428-23-24.455s10.168-23.68 23-24.455V14H10v-3zM23.5 45.5c0 11.37 8.826 20.679 20 21.449V24.05c-11.174.77-20 10.079-20 21.449Zm23-21.448v42.896c11.175-.77 20-10.078 20-21.448s-8.825-20.678-20-21.448');
		svg.appendChild(logo);
		return svg;
	}

	const paths = [
		[],
		['M5 10a7 7 0 0 1 14 0H5Z', 'M6 11v5a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-5', 'M4 12v4', 'M20 12v4', 'M8 5L6 2.8', 'M16 5l2-2.2', 'M9 18v3', 'M15 18v3'],
		['M12 7c-1.2-2.1-4.1-2.3-5.8-.5-2.4 2.5-.8 8.1 1.4 11 1.2 1.6 2.4 1.8 4.4.8 1.8 1 3.1.8 4.3-.8 1.2-1.6 2.2-4 2.3-5.7-2.5-.5-3.5-3.6-1.4-5.5-2.1-2-4.2-1.5-5.2.7Z', 'M13 5c.1-2 1.4-3 3.2-3'],
		['M3 4.5h18v12H3z', 'M8 21h8', 'M12 16.5V21', 'M7 8h10', 'M8 11h8'],
		['M5 7.5h14a3 3 0 0 1 2.8 4.1l-1.2 3.1a3 3 0 0 1-4.5 1.3L13.5 14h-3l-2.6 2a3 3 0 0 1-4.5-1.3l-1.2-3.1A3 3 0 0 1 5 7.5Z', 'M7 10v4', 'M5 12h4', 'M16.5 10.5h.1', 'M18.5 13h.1'],
		['M5 15L0 7L2.5 5.5L10 16', 'M5 15L22 18.5L20 21L3 18Z'],
		['M2.5 4.5h14v11h-14z', 'M6 19h7', 'M9.5 15.5V19', 'M19 7h3v14h-3z', 'M20.5 10h.1', 'M20.5 13h.1', 'M20.5 16h.1'],
		['M12 3v2', 'M7 7a7 7 0 0 1 10 0', 'M4.5 4.5a10.5 10.5 0 0 1 15 0', 'M9.5 10a3.5 3.5 0 0 1 5 0', 'M12 14.5h.1'],
		['M6 3V12', 'M18 3V12', 'M3 12h18v8H3z', 'M7 15h.1', 'M12 15h.1', 'M17 15h.1'],
		['M12 2.5V12', 'M2.6 5L8.5 12', 'M21.4 5L15.5 12', 'M5.5 12.5h13a2.5 2.5 0 0 1 2.5 2.5v2.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5V15a2.5 2.5 0 0 1 2.5-2.5Z', 'M8 16h.1', 'M12 16h.1', 'M16 16h.1'],
		['M4 13L1.5 5', 'M8 13L6.5 2.5', 'M16 13L17.5 3', 'M20 13L22 6', 'M3 13h18v7H3z', 'M7 16h.1', 'M12 16h.1', 'M17 16h.1'],
		['M4 3h16v18H4z', 'M7 6h10v4H7z', 'M7 12h10v4H7z', 'M7 18h2', 'M12 18h2', 'M17 7h.1', 'M17 13h.1']
	];
	const group = document.createElementNS(ns, 'g');
	group.setAttribute('fill', 'none');
	group.setAttribute('stroke', 'currentColor');
	group.setAttribute('stroke-width', '1.65');
	group.setAttribute('stroke-linecap', 'round');
	group.setAttribute('stroke-linejoin', 'round');
	paths[n].forEach(function(d) {
		const path = document.createElementNS(ns, 'path');
		path.setAttribute('d', d);
		group.appendChild(path);
	});
	svg.appendChild(group);
	return svg;
}

function makeNetworkIcon(index, size) {
	const ns = 'http://www.w3.org/2000/svg';
	const svg = makeDeviceIcon(0, size || 32);
	if (index < 1 || index > 9)
		return svg;
	const badge = document.createElementNS(ns, 'circle');
	badge.setAttribute('cx', '64');
	badge.setAttribute('cy', '64');
	badge.setAttribute('r', '26.1');
	badge.setAttribute('fill', '#ffffff');
	badge.setAttribute('stroke', '#000000');
	badge.setAttribute('stroke-width', '2');
	const number = document.createElementNS(ns, 'text');
	number.setAttribute('x', '64');
	number.setAttribute('y', '75');
	number.setAttribute('fill', '#000000');
	number.setAttribute('font-size', '30.6');
	number.setAttribute('font-weight', '700');
	number.setAttribute('text-anchor', 'middle');
	number.textContent = String(index);
	svg.appendChild(badge);
	svg.appendChild(number);
	return svg;
}

const callGetFeatures = rpc.declare({
	object: 'luci.zerotier',
	method: 'getFeatures',
	expect: { '': {} }
});

const callGetNetworks = rpc.declare({
	object: 'luci.zerotier',
	method: 'getNetworks',
	expect: { '': {} }
});

const callGetPeers = rpc.declare({
	object: 'luci.zerotier',
	method: 'getPeers',
	expect: { '': {} }
});

const callGetVersion = rpc.declare({
	object: 'luci.zerotier',
	method: 'getVersion',
	expect: { '': {} }
});

const callGetEvents = rpc.declare({
	object: 'luci.zerotier',
	method: 'getEvents',
	expect: { '': {} }
});

const callClearEvents = rpc.declare({
	object: 'luci.zerotier',
	method: 'clearEvents',
	expect: { '': {} }
});

const callPingPeer = rpc.declare({
	object: 'luci.zerotier',
	method: 'pingPeer',
	params: [ 'network', 'node', 'ip' ],
	expect: { '': {} }
});

const callPingPeers = rpc.declare({
	object: 'luci.zerotier',
	method: 'pingPeers',
	params: [ 'targets' ],
	expect: { '': {} }
});

const callProbeNeighbors = rpc.declare({
	object: 'luci.zerotier',
	method: 'probeNeighbors',
	params: [ 'targets' ],
	expect: { '': {} }
});

const callRemoveNetworkPeer = rpc.declare({
	object: 'luci.zerotier',
	method: 'removeNetworkPeer',
	params: [ 'network', 'node' ],
	expect: { '': {} }
});

const callSetPeerAlias = rpc.declare({
	object: 'luci.zerotier',
	method: 'setPeerAlias',
	params: [ 'node', 'alias' ],
	expect: { '': {} }
});

const callGetUiState = rpc.declare({
	object: 'luci.zerotier',
	method: 'getUiState',
	expect: { '': {} }
});

const callSetMembersOnly = rpc.declare({
	object: 'luci.zerotier',
	method: 'setMembersOnly',
	params: [ 'enabled' ],
	expect: { '': {} }
});

const callGetDevices = rpc.declare({
	object: 'luci.zerotier',
	method: 'getDevices',
	expect: { '': {} }
});

const callSetDevice = rpc.declare({
	object: 'luci.zerotier',
	method: 'setDevice',
	params: [ 'network', 'id', 'name', 'ipv4', 'ipv6', 'icon_index' ],
	expect: { '': {} }
});

function hasFeature(features, id) {
	return Array.isArray(features) && features.indexOf(id) !== -1;
}

function hasNetworkId(id) {
	return typeof id === 'string' && id.trim() !== '';
}

function isEnabled(value) {
	return value === true || value === 1 || value === '1' || value === 'true';
}

const TOPOLOGY_SCALE = 1.38;
const TOPOLOGY_SCALE_KEYS = [
	'peerCardRadius', 'squareCardRadius', 'peerTitleLeftOffset',
	'deviceIconSize', 'deviceIconOffsetX', 'deviceIconOffsetY',
	'networkIconSize', 'networkIconOffsetX', 'networkIconOffsetY',
	'networkTitleLeftOffset', 'squareTitleLeftOffset', 'pingStatsRightOffset',
	'nodeWidthComfortable', 'nodeWidthBalanced', 'nodeWidthCompact',
	'titleFontComfortable', 'titleFontBalanced', 'titleFontCompact',
	'detailFontComfortable', 'detailFontBalanced', 'detailFontCompact',
	'titleLineHeightComfortable', 'titleLineHeightBalanced', 'titleLineHeightCompact',
	'detailLineHeightComfortable', 'detailLineHeightBalanced', 'detailLineHeightCompact',
	'columnGap', 'outerGap', 'topOffset', 'rowGap', 'cardRadius',
	'cardBaseHeight', 'cardTextTopOffset', 'titleLeftOffset', 'titleTopOffset',
	'detailLeftOffset', 'dotOffsetX', 'dotOffsetY', 'dotRadius',
	'cardStrokeWidth', 'linkStrokeWidth', 'peerIpOffsetX',
	'roleBadgeTextBaselineOffset', 'cardHoverStrokeWidth',
	'columnHeaderOffsetY', 'columnHeaderFontIncrease', 'svgBottomPadding',
	'cardMinHeightComfortable', 'cardMinHeightCompact',
	'localCardMinHeightComfortable', 'localCardMinHeightCompact',
	'roleBadgeHeight', 'roleBadgeRight', 'roleBadgeTop', 'roleBadgeFont',
	'planetBadgeWidth', 'leafBadgeWidth', 'svgMinWidth',
	'pathFontSizeReduction', 'pathCharsReduction', 'peerIpLineHeightReduction',
	'networkIfaceGap'
];

function getScaledTopologyLayout() {
	const layout = Object.assign({}, TOPOLOGY_LAYOUT);
	TOPOLOGY_SCALE_KEYS.forEach(function(key) {
		layout[key] = Math.round(layout[key] * TOPOLOGY_SCALE * 10) / 10;
	});
	return layout;
}

function makeMembersOnlyToggle(view) {
	const input = E('input', { type: 'checkbox' });
	input.checked = isEnabled(view._membersOnly);
	input.addEventListener('change', function() {
		view.setMembersOnly(input.checked);
	});
	return E('label', {
		style: 'display:flex;align-items:center;gap:0.45em;white-space:nowrap;font-weight:normal'
	}, [ input, _('Members only') ]);
}

function validateIPv4Address(value) {
	if (!value)
		return '';

	const parts = value.split('.');
	if (parts.length !== 4)
		return _('Enter a valid IPv4 address (four numbers from 0 to 255).');

	for (let i = 0; i < parts.length; i++) {
		if (!/^[0-9]{1,3}$/.test(parts[i]) || Number(parts[i]) > 255)
			return _('Each IPv4 octet must be between 0 and 255.');
	}

	return '';
}

function validateAbsolutePath(section_id, value) {
	if (!value)
		return true;

	if (!value.startsWith('/'))
		return _('Path must be absolute (start with /)');

	if (value.includes('..') || value.includes('//'))
		return _('Invalid path');

	return true;
}

function showQRUnavailable() {
	ui.showModal(_('QR code is not available'), [
		E('p', {},
			_('QR code generation requires the luci-lib-uqr package, which is not installed. Install it and try again.')),
		E('div', { class: 'right' },
			E('button', { class: 'btn cbi-button cbi-button-neutral', click: ui.hideModal }, _('Dismiss'))
		)
	]);
}

function showNetworkQRCode(networkId) {
	if (!hasNetworkId(networkId))
		return;

	const payload = 'https://joinzt.com/addnetwork?nwid=' +
		encodeURIComponent(networkId) + '&v=1';

	function openModal(uqr) {
		const svg = uqr.renderSVG(payload, {
			pixelSize: 4,
			whiteColor: 'white',
			blackColor: 'black',
			ecc: 'M',
		});

		const img = E('img', {
			src: 'data:image/svg+xml,' + encodeURIComponent(svg),
			alt: networkId,
			style: 'display:block;width:220px;height:220px'
		});

		const code = E('div', {
			style: 'display:inline-block;margin:1em auto;padding:12px;background:#fff;border-radius:4px;line-height:0'
		}, [ img ]);

		ui.showModal(_('Join ZeroTier'), [
			E('div', { style: 'text-align:center' }, [
				E('p', {}, _('Use your phone camera to join this ZeroTier network:')),
				E('p', {
					style: 'font-family:monospace;font-size:1.1em;margin:0.5em 0;word-break:break-all'
				}, networkId),
				code,
				E('p', {
					style: 'margin-top:1em;opacity:0.85;font-size:90%'
				}, _('Only use this if it was sent from someone you trust.'))
			]),
			E('div', { class: 'right' },
				E('button', { class: 'btn cbi-button cbi-button-neutral', click: ui.hideModal }, _('Dismiss'))
			)
		]);
	}

	L.require('uqr').then(function(uqr) {
		openModal(uqr);
	}).catch(function(err) {
		console.debug('luci-app-zerotier QR generation:', err);
		showQRUnavailable();
	});
}

function makeQRButton(networkId, opts) {
	opts = opts || {};

	const id = networkId || '';

	return E('button', {
		class: opts.className || 'btn cbi-button cbi-button-action',
		type: 'button',
		title: _('Show QR code'),
		style: opts.style || 'padding:0.1em 0.4em',
		click: function(ev) {
			ev.preventDefault();
			ev.stopPropagation();

			let cur = id;
			if (typeof opts.getId === 'function')
				cur = opts.getId() || '';

			if (hasNetworkId(cur))
				showNetworkQRCode(cur);
		}
	}, opts.label || _('QR'));
}

return view.extend({
	addFooter() {
		const footer = this.super('addFooter', []);
		this.pageActions = footer.querySelector('.cbi-page-actions');
		return footer;
	},

	setSaveActionsVisible(show) {
		if (this.pageActions)
			this.pageActions.style.display = show ? '' : 'none';
	},

	load() {
		return callGetFeatures().then(function(res) {
			const zt = res?.zerotier || {};
			if (zt.error)
				console.debug('luci-app-zerotier getFeatures:', zt.error);
			return Array.isArray(zt.features) ? zt.features : [];
		}).catch(function(err) {
			console.debug('luci-app-zerotier getFeatures:', err);
			return [];
		});
	},


	renderNetworks(data) {
		if (!Array.isArray(data) || data.length === 0)
			return E('div', {}, _('No networks.'));
		const fields = [
			{ label: _('Network Name'), value: function(n) { return n.name || '—'; } },
			{ label: _('Network ID'), value: function(n) {
				const id = n.network_id || '';
				return id ? E('span', { style: 'white-space:nowrap;font-family:monospace' }, [
					id, this.qrFeature ? ' ' : '', this.qrFeature ? makeQRButton(id) : ''
				]) : '—';
			}.bind(this) },
			{ label: _('Network Device'), value: function(n) { return n.device_name || '—'; } },
			{ label: _('Type'), value: function(n) { return n.type || '—'; } },
			{ label: _('Status'), value: function(n) { return n.status || '—'; } },
			{ label: _('MAC Address'), value: function(n) { return n.mac || '—'; } },
			{ label: _('IP Address'), value: function(n) { return n.ip_address || '—'; } },
			{ label: _('MTU'), value: function(n) { return n.mtu || '—'; } },
			{ label: _('Received'), value: function(n) { return '%1024mB'.format(n.rx_bytes ?? 0); } },
			{ label: _('Sent'), value: function(n) { return '%1024mB'.format(n.tx_bytes ?? 0); } }
		];
		const rows = fields.map(function(field) {
			return E('tr', { class: 'tr' }, [
				E('th', { class: 'th left', style: 'position:sticky;left:0;z-index:1;background:var(--background-color-high,var(--background-color-medium));white-space:nowrap' }, field.label),
				...data.map(function(network) { return E('td', { class: 'td left', style: 'min-width:15em;vertical-align:top' }, field.value(network)); })
			]);
		});
		return E('div', {}, [
			E('h3', { style: 'text-align:center' }, _('Network Information')),
			E('div', { class: 'cbi-map-descr', style: 'text-align:center;margin-bottom:0.8em' }, _('Joined networks reported by the ZeroTier service.')),
			E('div', { style: 'overflow-x:auto;max-width:100%' }, E('table', { class: 'table', style: 'min-width:max-content' }, [
				...rows
			]))
		]);
	},

	renderPeers(data, networks) {
		const self = this;
		const all = Array.isArray(data) ? data.slice() : [];
		const networkList = Array.isArray(networks) ? networks :
			(Array.isArray(this._lastNetworks) ? this._lastNetworks : []);
		const networkNames = {};
		networkList.forEach(function(network) {
			if (network.network_id)
				networkNames[String(network.network_id).toLowerCase()] = network.name || network.network_id;
		});
		function getPeerNetworks(peer) {
			return (Array.isArray(peer.network_ids) ? peer.network_ids : []).map(function(id) {
				return networkNames[String(id).toLowerCase()] || id;
			}).join(', ');
		}
		const membersOnly = isEnabled(this._membersOnly);
		const filtered = membersOnly ? all.filter(function(peer) { return isEnabled(peer.member); }) : all;
		const columns = [
			{ key: 'peer', label: _('Peer'), tip: 'Peer alias and ZeroTier Node ID', value: function(p) { return p.alias || p.address || ''; } },
			{ key: 'networks', label: _('Networks'), tip: 'Network names where this peer was observed', value: getPeerNetworks },
			{ key: 'version', label: _('Version'), tip: 'ZeroTier version reported by this peer', value: function(p) { return p.version || ''; } },
			{ key: 'role', label: _('Role'), tip: 'ZeroTier peer role', value: function(p) { return p.role || ''; } },
			{ key: 'latency', label: _('Latency, ms'), tip: 'Reported peer latency in milliseconds', value: function(p) { return Number(p.latency) || 0; } },
			{ key: 'link', label: _('Link'), tip: 'DIRECT or RELAY path classification', value: function(p) { return p.link || ''; } },
			{ key: 'path', label: _('Path'), tip: 'Preferred peer path address', value: function(p) { return p.path || ''; } }
		];
		const sort = this._peerSort || (this._peerSort = { key: 'peer', desc: false });
		const activeColumn = columns.find(function(c) { return c.key === sort.key; }) || columns[0];
		filtered.sort(function(a, b) {
			const av = activeColumn.value(a), bv = activeColumn.value(b);
			const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv :
				String(av).localeCompare(String(bv), undefined, { numeric: true, sensitivity: 'base' });
			return sort.desc ? -cmp : cmp;
		});
		const header = E('tr', { class: 'tr table-titles' }, columns.map(function(col) {
			const active = sort.key === col.key;
			return E('th', { class: 'th', title: col.tip, style: 'cursor:pointer;white-space:nowrap',
				click: function() {
					if (sort.key === col.key) sort.desc = !sort.desc;
					else { sort.key = col.key; sort.desc = false; }
					self.refreshPeers();
				}
			}, col.label + (active ? (sort.desc ? ' ▼' : ' ▲') : ''));
		}));
		const rows = filtered.map(function(p, i) {
			return E('tr', { class: 'tr cbi-rowstyle-' + ((i % 2) + 1) }, [
				E('td', { class: 'td left', title: p.address || '' }, [ makeDeviceIcon(p.icon_index ?? 0, 18), ' ', p.alias || p.address || '—', p.alias ? ' {' + p.address + '}' : '' ]),
				E('td', { class: 'td left', title: (p.network_ids || []).join(', ') }, getPeerNetworks(p) || '—'),
				E('td', { class: 'td center' }, p.version || '—'),
				E('td', { class: 'td center' }, p.role || '—'),
				E('td', { class: 'td right' }, p.latency || '—'),
				E('td', { class: 'td center' }, p.link || '—'),
				E('td', { class: 'td left' }, p.path || '—')
			]);
		});
		const toggle = makeMembersOnlyToggle(this);
		return E('div', {}, [
			E('div', { style: 'display:flex;align-items:center;gap:1em;flex-wrap:nowrap' }, [
				E('h3', { style: 'margin:0' }, _('Peer Information')),
				E('div', { style: 'margin-left:auto;flex:0 0 auto' }, toggle)
			]),
			E('div', { class: 'cbi-map-descr', style: 'text-align:center' }, _('Peers and paths reported by the ZeroTier service.')),
			E('table', { class: 'table' }, [header, ...rows]),
			filtered.length ? '' : E('div', { class: 'cbi-map-descr' }, membersOnly ? 'No configured members are currently observed.' : _('No peers.')),
			E('div', { class: 'cbi-map-descr', style: 'text-align:right;font-size:0.85em;opacity:0.7;margin-top:0.35em' }, _('UI build: %s').format(uiBuild))
		]);
	},

	setMembersOnly(enabled) {
		this._membersOnly = enabled === true;
		return callSetMembersOnly(this._membersOnly ? '1' : '0').catch(function(err) {
			console.debug('luci-app-zerotier setMembersOnly:', err);
		}).finally(L.bind(function() { this.refreshPeers(); this.redrawTopology(); }, this));
	},

	refreshNetworks() {
		const container = document.getElementById('zerotier-networks');
		if (!container || container.offsetParent === null)
			return Promise.resolve();

		return callGetNetworks().then(L.bind(function(res) {
			this._netErrLogged = false;
			res = res || {};
			const list = res.zerotier?.networks;
			const data = Array.isArray(list) ? list : [];
			this._lastNetworks = data;
			const content = this.renderNetworks(data);
			container.replaceChildren(content);
		}, this)).catch(L.bind(function(err) {
			if (!this._netErrLogged) {
				this._netErrLogged = true;
				console.debug('luci-app-zerotier getNetworks:', err);
			}
		}, this));
	},

	refreshPeers() {
		if (this._refreshPeersPromise)
			return this._refreshPeersPromise;

		const container = document.getElementById('zerotier-peers');
		if (!container)
			return Promise.resolve();

		const eventsContainer = document.getElementById('zerotier-events');
		const loadEvents = !!(eventsContainer && eventsContainer.offsetParent !== null);

		if (Array.isArray(this._lastPeers) && container.offsetParent !== null)
			container.replaceChildren(this.renderPeers(this._lastPeers, this._lastNetworks));

		const networksPromise = Array.isArray(this._lastNetworks) ?
			Promise.resolve(this._lastNetworks) :
			callGetNetworks().then(L.bind(function(networkRes) {
				const networks = networkRes?.zerotier?.networks;
				this._lastNetworks = Array.isArray(networks) ? networks : [];
				return this._lastNetworks;
			}, this));

		const request = Promise.all([ callGetPeers(), networksPromise ]).then(L.bind(function(results) {
			const res = results[0] || {};
			const networkList = results[1] || [];
			this._peerErrLogged = false;
			const list = res.zerotier?.peers;
			const data = Array.isArray(list) ? list : [];
			this._lastPeers = data;
			if (!loadEvents) {
				if (container.offsetParent !== null)
					container.replaceChildren(this.renderPeers(data, networkList));
				return;
			}
			return callGetEvents().then(L.bind(function(eventRes) {
				const eventList = eventRes?.zerotier?.events;
				this._peerEvents = this.parsePeerEvents(eventList);
				this.refreshEvents();
			if (container.offsetParent !== null) {
				const content = this.renderPeers(data, networkList);
				container.replaceChildren(content);
			}
		}, this));
		}, this)).catch(L.bind(function(err) {
			if (!this._peerErrLogged) {
				this._peerErrLogged = true;
				console.debug('luci-app-zerotier getPeers:', err);
			}
		}, this));

		this._refreshPeersPromise = request.finally(L.bind(function() {
			this._refreshPeersPromise = null;
		}, this));
		return this._refreshPeersPromise;
	},


	renderEvents() {
		const self = this;
		const events = this._peerEvents || [];
		const rows = events.map(function(event) {
			return E('tr', { class: 'tr' }, [
				E('td', { class: 'td left', style: 'white-space:nowrap;width:12em' }, event.time),
				E('td', { class: 'td left' }, event.text)
			]);
		});
		const content = events.length ? E('table', { class: 'table' }, rows) :
			E('div', { style: 'padding:0.75em' }, _('No events recorded yet.'));
		const clearButton = E('button', {
			'class': 'btn cbi-button cbi-button-neutral',
			'type': 'button',
			'click': function() {
				if (!events.length || !confirm(_('Clear all recent events?')))
					return;
				clearButton.disabled = true;
				callClearEvents().then(function(res) {
					const result = res?.zerotier || res || {};
					if (result.error || result.result === 0)
						throw new Error(result.error || _('Unable to clear events'));
					self._peerEvents = [];
					self.refreshEvents();
				}).catch(function(err) {
					clearButton.disabled = false;
					ui.addNotification(null, E('p', {}, _('Failed to clear events: %s').format(err.message || err)), 'error');
				});
			}
		}, _('Clear'));
		clearButton.disabled = !events.length;
		return E('div', {}, [
			E('div', {
				'style': 'display:flex;align-items:center;justify-content:space-between;gap:0.75em;margin-bottom:0.5em'
			}, [
				E('h3', { 'style': 'margin:0' }, _('Recent events')),
				clearButton
			]),
			E('div', { class: 'cbi-map-descr', style: 'margin-bottom:0.8em' },
				_('Peer link/path changes and ZeroTier-related system messages recorded on this router.')),
			E('div', {
				'class': 'zt-events-scroll',
				'style': 'max-height:420px;overflow-y:auto;border-top:1px solid var(--dark-primary);border-bottom:1px solid var(--dark-primary)'
			}, content),
			E('div', { class: 'cbi-map-descr', style: 'opacity:0.75;margin-top:0.8em' },
				_('A peer missing from the local list is not necessarily offline. The event log is stored in /tmp and is cleared on reboot; only changes observed during polling are recorded.'))
		]);
	},

	parsePeerEvents(eventList) {
		const eventSeen = {};
		return (Array.isArray(eventList) ? eventList : []).slice().reverse().map(function(line) {
			const value = String(line || '');
			const split = value.indexOf('\t');
			let time = split >= 0 ? value.slice(0, split) : '';
			let text = split >= 0 ? value.slice(split + 1) : value;
			text = text.replace(/^\s+/, '');
			if (split < 0) {
				const iso = text.match(/^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})\s+(.*)$/);
				if (iso) { time = iso[1]; text = iso[2]; }
			}
			if (text.indexOf('logread: ') === 0)
				text = text.slice(9);
			const syslog = text.match(/^(?:[A-Za-z]{3}\s+)?([A-Za-z]{3})\s+([0-9]{1,2})\s+([0-9]{2}:[0-9]{2}:[0-9]{2})(?:\s+([0-9]{4}))?\s+(.*)$/);
			if (syslog && (time === 'SYSLOG' || !time || split < 0 || text !== value)) {
				const months = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };
				time = syslog[4] ? syslog[4] + '-' + (months[syslog[1]] || '01') + '-' + syslog[2].padStart(2, '0') + ' ' + syslog[3] :
					syslog[1] + ' ' + syslog[2].padStart(2, '0') + ' ' + syslog[3];
				text = syslog[5];
			}
			const key = time + '\t' + text;
			if (eventSeen[key])
				return null;
			eventSeen[key] = true;
			return { time: time, text: text };
		}).filter(Boolean);
	},

	refreshEventsFromBackend() {
		const container = document.getElementById('zerotier-events');
		if (!container || container.offsetParent === null)
			return Promise.resolve();
		if (this._refreshEventsPromise)
			return this._refreshEventsPromise;

		this._refreshEventsPromise = callGetEvents().then(L.bind(function(res) {
			this._peerEvents = this.parsePeerEvents(res?.zerotier?.events);
			this.refreshEvents();
		}, this)).catch(function(err) {
			console.debug('luci-app-zerotier getEvents:', err);
		}).finally(L.bind(function() {
			this._refreshEventsPromise = null;
		}, this));
		return this._refreshEventsPromise;
	},

	refreshEvents() {
		const container = document.getElementById('zerotier-events');
		if (!container || container.offsetParent === null)
			return;
		const oldScroll = container.querySelector('.zt-events-scroll');
		const scrollTop = oldScroll ? oldScroll.scrollTop : 0;
		container.replaceChildren(this.renderEvents());
		const newScroll = container.querySelector('.zt-events-scroll');
		if (newScroll)
			newScroll.scrollTop = scrollTop;
	},


	showDeviceEditor(networkId, device, allDevices) {
		const self = this;
		const current = device || {};
		const name = E('input', { type: 'text', class: 'cbi-input-text', value: current.name || '', maxlength: 64, autocomplete: 'organization-title', 'data-lpignore': 'true', 'data-1p-ignore': 'true' });
		const id = E('input', { type: 'text', class: 'cbi-input-text', value: current.id || '', maxlength: 10, autocomplete: 'off', 'data-lpignore': 'true', 'data-1p-ignore': 'true' });
		const ipv4 = E('input', { type: 'text', class: 'cbi-input-text', value: current.ipv4 || '', maxlength: 64, autocomplete: 'off', 'data-lpignore': 'true', 'data-1p-ignore': 'true', inputmode: 'decimal' });
		const ipv6 = E('input', { type: 'text', class: 'cbi-input-text', value: current.ipv6 || '', maxlength: 64, autocomplete: 'off', 'data-lpignore': 'true', 'data-1p-ignore': 'true' });
		const ipv4Error = E('div', { style: 'display:none;color:var(--error-color-high,#c44);font-size:0.9em;margin-top:0.25em' });
		function updateIPv4Validation() {
			const message = validateIPv4Address(ipv4.value.trim());
			ipv4Error.textContent = message;
			ipv4Error.style.display = message ? '' : 'none';
			ipv4.setAttribute('aria-invalid', message ? 'true' : 'false');
			return !message;
		}
		ipv4.addEventListener('input', updateIPv4Validation);
		const currentIcon = current.icon_index ?? 0;
		let selectedIcon = Number.isInteger(Number(currentIcon)) && Number(currentIcon) >= 0 && Number(currentIcon) <= 11 ? Number(currentIcon) : 0;
		const iconPicker = E('div', { style: 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0.4em' });
		const iconButtons = [];
		DEVICE_ICON_NAMES.forEach(function(label, iconIndex) {
			const button = E('button', {
				'type': 'button',
				'class': 'btn cbi-button cbi-button-neutral',
				'style': 'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.25em;min-width:0;min-height:4.5em;padding:0.35em;border:1px solid ' + (selectedIcon === iconIndex ? 'var(--primary-color-high,#527da5)' : 'var(--border-color-medium,currentColor)') + ';background:' + (selectedIcon === iconIndex ? 'var(--background-color-high,rgba(82,125,165,0.12))' : 'transparent'),
				'title': label,
				'aria-pressed': selectedIcon === iconIndex ? 'true' : 'false',
				'click': function() {
					selectedIcon = iconIndex;
					iconButtons.forEach(function(item, itemIndex) {
						const active = itemIndex === selectedIcon;
						item.style.borderColor = active ? 'var(--primary-color-high,#527da5)' : 'var(--border-color-medium,currentColor)';
						item.style.background = active ? 'var(--background-color-high,rgba(82,125,165,0.12))' : 'transparent';
						item.setAttribute('aria-pressed', active ? 'true' : 'false');
					});
				}
			}, [ makeDeviceIcon(iconIndex, 24), E('span', { style: 'font-size:0.75em;line-height:1.2;text-align:center;overflow-wrap:anywhere' }, label) ]);
			iconButtons.push(button);
			iconPicker.appendChild(button);
		});
		let nameEdited = false;
		let iconEdited = false;
		name.addEventListener('input', function() { nameEdited = true; });
		function loadGlobalPeerDefaults() {
			if (device)
				return;
			const node = id.value.trim().toLowerCase();
			if (!/^[0-9a-f]{10}$/.test(node))
				return;
			const configured = (allDevices || []).find(function(item) { return String(item.id || '').toLowerCase() === node; });
			const observed = (self._lastPeers || []).find(function(item) { return String(item.address || '').toLowerCase() === node; });
			const source = configured || observed;
			if (!source)
				return;
			if (!nameEdited)
				name.value = source.name || source.alias || '';
			if (!iconEdited) {
				selectedIcon = Number(source.icon_index) >= 0 && Number(source.icon_index) <= 11 ? Number(source.icon_index) : 0;
				iconButtons.forEach(function(button, index) {
					const active = index === selectedIcon;
					button.style.borderColor = active ? 'var(--primary-color-high,#527da5)' : 'var(--border-color-medium,currentColor)';
					button.style.background = active ? 'var(--background-color-high,rgba(82,125,165,0.12))' : 'transparent';
					button.setAttribute('aria-pressed', active ? 'true' : 'false');
				});
			}
		}
		id.addEventListener('change', loadGlobalPeerDefaults);
		id.addEventListener('blur', loadGlobalPeerDefaults);
		iconButtons.forEach(function(button) { button.addEventListener('click', function() { iconEdited = true; }); });
		const save = E('button', {
			class: 'btn cbi-button cbi-button-positive',
			type: 'button',
			click: function() {
				if (!updateIPv4Validation()) {
					ipv4.focus();
					return;
				}
				save.disabled = true;
				callSetDevice(networkId, id.value.trim(), name.value.trim(),
					ipv4.value.trim(), ipv6.value.trim(), String(selectedIcon)).then(function(res) {
					const result = res?.zerotier || res || {};
					if (result.error || result.result === 0)
						throw new Error(result.error || _('Unable to save device'));
					ui.hideModal();
					self.refreshTopology();
				}).catch(function(err) {
					save.disabled = false;
					ui.addNotification(null, E('p', {}, _('Failed to save device: %s').format(err.message || err)), 'error');
				});
			}
		}, _('Save'));
		const actions = [ E('button', { class: 'btn cbi-button cbi-button-neutral', click: ui.hideModal }, _('Cancel')) ];
		if (device) {
			actions.push(E('button', {
				class: 'btn cbi-button cbi-button-negative',
				click: function() {
					callRemoveNetworkPeer(networkId, current.id).then(function(res) {
						const result = res?.zerotier || res || {};
						if (result.error || result.result === 0)
							throw new Error(result.error || _('Unable to remove device'));
						ui.hideModal();
						self.refreshTopology();
					}).catch(function(err) {
						ui.addNotification(null, E('p', {}, _('Failed to remove device: %s').format(err.message || err)), 'error');
					});
				}
			}, _('Remove')));
		}
		actions.push(save);
		ui.showModal(device ? _('Edit device') : _('Add device'), [
			E('div', { class: 'cbi-section' }, [
				E('div', { class: 'cbi-value' }, [ E('label', { class: 'cbi-value-title' }, _('Name')), E('div', { class: 'cbi-value-field' }, name) ]),
				E('div', { class: 'cbi-value' }, [ E('label', { class: 'cbi-value-title' }, _('Icon')), E('div', { class: 'cbi-value-field' }, iconPicker) ]),
				E('div', { class: 'cbi-value' }, [ E('label', { class: 'cbi-value-title' }, _('ZeroTier node ID')), E('div', { class: 'cbi-value-field' }, id) ]),
				E('div', { class: 'cbi-value' }, [ E('label', { class: 'cbi-value-title' }, _('IPv4 address')), E('div', { class: 'cbi-value-field' }, [ipv4, ipv4Error]) ]),
				E('div', { class: 'cbi-value' }, [ E('label', { class: 'cbi-value-title' }, _('IPv6 address')), E('div', { class: 'cbi-value-field' }, ipv6) ])
			]),
			E('div', { class: 'right' }, actions)
		]);
	},

	showDevicesManager(networks, devices) {
		const self = this;
		const sections = [];
		const selectedId = this._selectedNetworkId || ((networks || [])[0] || {}).network_id || '';
		const networkList = (networks || []).filter(function(network) { return network.network_id === selectedId; }).slice();
		(devices || []).filter(function(device) { return device.network_id === selectedId; }).forEach(function(device) {
			if (!networkList.some(function(network) { return network.network_id === device.network_id; }))
				networkList.push({ network_id: device.network_id, name: _('Unjoined network') });
		});
		networkList.forEach(function(network) {
			const networkId = network.network_id || '';
			const records = (devices || []).filter(function(device) {
				return device.network_id === networkId;
			});
			const rows = records.map(function(device, index) {
				return E('div', {
					style: 'display:flex;align-items:center;gap:1em;padding:0.65em 0;' +
						(index < records.length - 1 ? 'border-bottom:1px solid var(--border-color-medium, currentColor);' : '')
				}, [
					E('div', {
						style: 'flex:1;min-width:0;overflow-wrap:anywhere'
				}, [
						E('div', { style: 'display:flex;align-items:center;gap:0.45em;font-weight:600' }, [ makeDeviceIcon(device.icon_index ?? 0, 20), E('span', {}, (device.name || _('Unnamed device')) + ' {' + device.id + '}') ]),
						E('div', { style: 'font-size:0.9em;color:var(--text-color-medium,currentColor);margin-top:0.2em' },
							[device.ipv4 || '', device.ipv6 ? ' / ' + device.ipv6 : ''])
					]),
					E('button', {
						class: 'btn cbi-button cbi-button-action',
						style: 'margin-left:auto;flex:0 0 auto',
						click: function() { self.showDeviceEditor(networkId, device); }
					}, _('Edit'))
				]);
			});
			const add = E('button', {
				class: 'btn cbi-button cbi-button-add',
				click: function() { self.showDeviceEditor(networkId, null, devices); }
			}, _('Add device'));

			sections.push(E('div', {
				class: 'cbi-section',
				style: 'padding:0.25em 0 0.75em;margin-bottom:1em;border-bottom:1px solid var(--border-color-medium,currentColor)'
			}, [
				E('h4', {
					style: 'font-size:1.08em;font-weight:600;padding:0.65em 0.8em;margin:0 0 0.35em;' +
						'background:var(--background-color-medium,var(--background-color-high,transparent));' +
						'border-radius:4px;border-inline-start:3px solid var(--border-color-high,var(--border-color-medium,currentColor))'
				}, (network.name || _('Network')) + ' {' + networkId + '}'),
				...(rows.length ? rows : [ E('div', { class: 'cbi-map-descr', style: 'padding:0.5em 0' }, _('No configured devices.')) ]),
				E('div', { style: 'padding-top:0.65em' }, add)
			]));
		});
		ui.showModal(_('Configured devices'), [
			...(sections.length ? sections : [ E('p', {}, _('Join a network before adding devices.')) ]),
			E('div', { class: 'right' }, E('button', { class: 'btn cbi-button cbi-button-neutral', click: ui.hideModal }, _('Close')))
		]);
	},

	renderTopology(networks, peers, nodeInfo, devices) {
		const L = getScaledTopologyLayout();
		const SVG_NS = L.svgNamespace;
		const networkList = Array.isArray(networks) ? networks : [];
		const allPeerList = Array.isArray(peers) ? peers.slice() : [];
		const deviceList = Array.isArray(devices) ? devices : [];
		if (!this._selectedNetworkId || !networkList.some(function(item) { return item.network_id === this._selectedNetworkId; }, this))
			this._selectedNetworkId = networkList.length ? networkList[0].network_id : '';
		const selectedNetworkId = this._selectedNetworkId; // Scope topology operations to the active network.
		const selectedNetwork = networkList.find(function(item) { return item.network_id === selectedNetworkId; }) || {};
		const memberList = deviceList.filter(function(device) { return device.network_id === selectedNetworkId; });
		const peerList = allPeerList.filter(function(peer) {
			const ids = Array.isArray(peer.network_ids) ? peer.network_ids : [];
			const globalRole = /^(PLANET|MOON)$/.test(String(peer.role || '').toUpperCase());
			return ids.indexOf(selectedNetworkId) !== -1 || globalRole;
		}).map(function(peer) {
			const addresses = String(peer.ip_address || '').split(',').filter(function(entry) {
				return entry.indexOf('[' + selectedNetworkId + ']') !== -1;
			});
			return Object.assign({}, peer, { ip_address: addresses.join(',') });
		});

		const peerIdSet = Object.create(null);
		const memberIdSet = Object.create(null);
		const networkMemberCounts = Object.create(null);
		const networkPeerCounts = Object.create(null);
		peerList.forEach(function(peer) {
			const id = String(peer.address || '').toLowerCase();
			if (id)
				peerIdSet[id] = true;
		});
		memberList.forEach(function(device) {
			const id = String(device.id || '').toLowerCase();
			if (id)
				memberIdSet[id] = true;
		});
		deviceList.forEach(function(device) {
			const id = device.network_id || '';
			if (id)
				networkMemberCounts[id] = (networkMemberCounts[id] || 0) + 1;
		});
		allPeerList.forEach(function(peer) {
			const ids = Array.isArray(peer.network_ids) ? peer.network_ids : [];
			ids.forEach(function(id) {
				networkPeerCounts[id] = (networkPeerCounts[id] || 0) + 1;
			});
		});
		const pingResults = this._pingResults || (this._pingResults = {});
		const pingInFlight = this._pingInFlight || (this._pingInFlight = {});
		const cardChecks = this._cardChecks || {};
		const self = this;
		const nodeText = String(nodeInfo || '');
		const nodeId = (nodeText.match(/^[0-9a-f]{10}/i) || [])[0] || _('Unavailable');
		const density = peerList.length <= L.comfortableMaxPeers ? 'comfortable' :
			peerList.length <= L.balancedMaxPeers ? 'balanced' : 'compact';
		const nodeWidth = density === 'comfortable' ? L.nodeWidthComfortable :
			density === 'balanced' ? L.nodeWidthBalanced : L.nodeWidthCompact;
		const titleFont = density === 'comfortable' ? L.titleFontComfortable :
			density === 'balanced' ? L.titleFontBalanced : L.titleFontCompact;
		const detailFont = density === 'comfortable' ? L.detailFontComfortable :
			density === 'balanced' ? L.detailFontBalanced : L.detailFontCompact;
		const titleLineHeight = density === 'comfortable' ? L.titleLineHeightComfortable :
			density === 'balanced' ? L.titleLineHeightBalanced : L.titleLineHeightCompact;
		const detailLineHeight = density === 'comfortable' ? L.detailLineHeightComfortable :
			density === 'balanced' ? L.detailLineHeightBalanced : L.detailLineHeightCompact;
		const leftX = L.outerGap;
		const centerX = leftX + nodeWidth + L.columnGap;
		const rightX = centerX + nodeWidth + L.columnGap;
		const width = rightX + nodeWidth + L.outerGap;
		const topY = L.topOffset;
		const rowGap = L.rowGap;
		const elements = [];

		function svgElement(name, attrs, content) {
			const el = document.createElementNS(SVG_NS, name);
			Object.keys(attrs || {}).forEach(function(key) {
				if (attrs[key] != null)
					el.setAttribute(key, attrs[key]);
			});
			if (content != null)
				el.appendChild(document.createTextNode(String(content)));
			return el;
		}

		function wrapText(value, maxChars) {
			const text = String(value == null ? '' : value);
			if (!text)
				return [];

			const words = text.split(/\s+/);
			const lines = [];
			let line = '';

			words.forEach(function(word) {
				while (word.length > maxChars) {
					if (line) {
						lines.push(line);
						line = '';
					}

					let cut = word.lastIndexOf(':', maxChars);
					if (cut < Math.floor(maxChars / 2))
						cut = maxChars;
					else
						cut++;

					lines.push(word.slice(0, cut));
					word = word.slice(cut);
				}

				if (!word)
					return;

				if (!line)
					line = word;
				else if ((line + ' ' + word).length <= maxChars)
					line += ' ' + word;
				else {
					lines.push(line);
					line = word;
				}
			});

			if (line)
				lines.push(line);

			return lines;
		}

		function addText(group, x, y, lines, attrs, lineHeight) {
			const text = svgElement('text', Object.assign({ x: x, y: y }, attrs || {}), null);
			lines.forEach(function(line, index) {
				text.appendChild(svgElement('tspan', {
					x: x,
					dy: index === 0 ? 0 : lineHeight
				}, line));
			});
			group.appendChild(text);
			return text;
		}

		function editPeerAlias(peerId, currentAlias) {
			const input = E('div', {
				'class': 'cbi-input-text',
				'contenteditable': 'true',
				'role': 'textbox',
				'aria-label': _('Peer alias'),
				'spellcheck': 'false',
				'data-lpignore': 'true',
				'data-1p-ignore': 'true',
				'style': 'width:100%;min-height:' + TOPOLOGY_LAYOUT.aliasEditorMinHeight + ';padding:0.5em;white-space:pre-wrap;overflow-wrap:anywhere'
			}, currentAlias || '');
			let save;
			input.addEventListener('keydown', function(ev) {
				if (ev.key === 'Enter' && !ev.isComposing) {
					ev.preventDefault();
					if (save && !save.disabled)
						save.click();
				}
			});
			input.addEventListener('paste', function(ev) {
				ev.preventDefault();
				const clipboard = ev.clipboardData || window.clipboardData;
				const text = clipboard ? clipboard.getData('text') : '';
				document.execCommand('insertText', false, text.replace(/[\r\n]+/g, ' '));
			});
			save = E('button', {
				'class': 'btn cbi-button cbi-button-positive',
				'type': 'button',
				'click': function() {
					const alias = (input.innerText || input.textContent).replace(/[\r\n]+/g, ' ').trim();
					save.disabled = true;
					callSetPeerAlias(peerId, alias).then(function(res) {
						const result = res?.zerotier || res || {};
						if (result.error || result.result === 0)
							throw new Error(result.error || _('Unable to save alias'));
						ui.hideModal();
						self.refreshPeers().then(function() {
							self.refreshTopology();
						});
					}).catch(function(err) {
						save.disabled = false;
						ui.addNotification(null, E('p', {}, _('Failed to save peer alias: %s').format(err.message || err)), 'error');
					});
				}
			}, _('Save'));
			const cancel = E('button', {
				'class': 'btn cbi-button cbi-button-neutral',
				'type': 'button',
				'click': ui.hideModal
			}, _('Cancel'));
			ui.showModal(_('Peer alias'), [
				E('p', {}, _('Set a local name for peer %s. Leave empty to remove the alias.').format(peerId)),
				input,
				E('div', { 'class': 'right', 'style': 'margin-top:1em' }, [ cancel, ' ', save ])
			]);
		}

		function makeCard(item, kind, index) {
			const isNetwork = kind === 'network';
			const isPeer = kind === 'peer' || kind === 'member';
			const peerId = isPeer ? String(item.address || item.id || '') : '';
			const title = isPeer ?
				(item.alias || _('Unknown')) + '  {' + peerId + '}' :
				(item.name || _('Unnamed network')) + '  {' + String(item.network_id || '') + '}';
			const networkAddresses = isNetwork && item.ip_address ?
				item.ip_address.split(/[\s,]+/).filter(Boolean) : [];
			const member = isPeer ? deviceList.find(function(device) {
				return device.network_id === selectedNetworkId && String(device.id || '').toLowerCase() === peerId.toLowerCase();
			}) : null;
			function isLinkLocalIPv6(address) {
				const host = String(address || '').replace(/\/[0-9]+$/, '').trim();
				return /^fe[89ab][0-9a-f]:/i.test(host);
			}
			function getObservedAddress(family) {
				const matcher = family === 4 ?
					/^\s*((?:[0-9]{1,3}\.){3}[0-9]{1,3})(?:\/[0-9]+)?\s*\[/ :
					/^\s*([0-9a-fA-F:]+)(?:\/[0-9]+)?\s*\[/;
				const entries = String(item.ip_address || '').split(',');
				for (let i = 0; i < entries.length; i++) {
					const match = entries[i].match(matcher);
					if (match && (family === 4 || match[1].indexOf(':') >= 0) &&
						!(family === 6 && isLinkLocalIPv6(match[1])))
						return match[1];
				}
				return '';
			}
			function makeAddressRows(family, configured) {
				const observed = item.offline ? '' : getObservedAddress(family);
				const configuredAddress = family === 6 && isLinkLocalIPv6(configured) ? '' : configured;
				const values = [];
				if (observed)
					values.push({ ip: observed, source: 'observed' });
				if (configuredAddress && configuredAddress !== observed)
					values.push({ ip: configuredAddress, source: 'uci' });
				return values.length ? values : [{ ip: '', source: 'uci' }];
			}
			const knownIPv4s = isPeer ? makeAddressRows(4, member?.ipv4 || item.ipv4 || '') : [];
			const knownIPv6s = isPeer ? makeAddressRows(6, member?.ipv6 || item.ipv6 || '') : [];
			const maxChars = density === 'comfortable' ? L.titleCharsComfortable : L.titleCharsCompact;
			const titleLines = wrapText(title, isPeer && item.role ? L.peerTitleCharsWithRole : isPeer ? maxChars - 1 : isNetwork ? Math.max(12, maxChars - 17) : maxChars);
			const detailMaxChars = density === 'comfortable' ? L.detailCharsComfortable : L.detailCharsCompact;
			let detailRows;
			let state;
			let role = '';
			let status = '';
			if (isPeer) {
				role = String(item.role || '').toUpperCase();
				if (item.offline) {
					detailRows = [];
				}
				else {
					const pathText = item.path ? _('Path') + ': ' + item.path : _('Path unavailable');
					const statusText = _('Status') + ': ' + (item.path_active ?
						(_('Active') + (item.latency ? ' (' + item.latency + ' ms)' : '')) :
						item.path_expired ? _('Expired') : _('Inactive'));
					detailRows = [
						{ lines: wrapText(pathText, Math.max(24, detailMaxChars - L.pathCharsReduction)), path: true },
						{ lines: wrapText(statusText, detailMaxChars), active: true }
					];
				}
				state = item.link === 'DIRECT' ? true : item.link === 'RELAY' ? 'warn' : null;
			}
			else {
				status = String(item.status || _('Unknown')).toUpperCase();
				detailRows = [
					{ lines: wrapText(_('Members') + ': ' + (item.member_count || 0), detailMaxChars) },
					{ lines: wrapText(_('Peers') + ': ' + (item.peer_count || 0), detailMaxChars) }
				];
				state = item.status === 'OK' ? true : item.status === 'ACCESS_DENIED' ? false : item.status ? 'warn' : null;
			}
			const detailLineCount = detailRows.reduce(function(total, row) {
				return total + (Array.isArray(row) ? row.length : row.lines.length);
			}, 0);
			const ipLineHeight = Math.max(1, detailLineHeight - L.peerIpLineHeightReduction);
			const height = Math.max(density === 'comfortable' ? L.cardMinHeightComfortable : L.cardMinHeightCompact,
				L.cardBaseHeight + titleLines.length * titleLineHeight +
				(isPeer ? 2 * ipLineHeight : 0) +
				networkAddresses.length * detailLineHeight + detailLineCount * detailLineHeight +
				(isNetwork && networkAddresses.length && item.device_name ? L.networkIfaceGap : 0));
			return {
				x: isNetwork ? leftX : kind === 'member' ? centerX : rightX,
				y: 0,
				width: nodeWidth,
				height: height,
				titleLines: titleLines,
				detailRows: detailRows,
				state: state,
				version: isPeer ? String(item.version || '') : '',
				knownIPv4s: knownIPv4s,
				knownIPv6s: knownIPv6s,
				ipLineHeight: ipLineHeight,
				offline: item.offline === true,
				localAddresses: networkAddresses,
				peerId: isPeer ? peerId : null,
				alias: isPeer ? (item.alias || '') : '',
				iconIndex: isNetwork ? (index < 9 ? index + 1 : 0) :
					isPeer ? (member?.icon_index ?? item.icon_index ?? 0) : 0,
				role: role,
				status: isNetwork ? status : '',
				iface: isNetwork ? (item.device_name || '') : '',
				kind: kind,
				key: kind + '-' + index
			};
		}

		function addCard(card) {
			const group = svgElement('g', { 'data-node': card.key }, null);
			const isPeer = card.kind === 'peer' || card.kind === 'member';
			const isLocal = card.kind === 'local';
			const warning = card.state === 'warn';
			const stroke = card.selected ? 'var(--primary-color-high, #527da5)' : card.offline ? 'var(--border-color-medium, #999)' :
				isLocal ? 'var(--primary-color-high, #527da5)' :
				card.state === true ? 'var(--success-color-high, #299d55)' :
				warning ? 'var(--warn-color-high, #c58b22)' :
				card.state === false ? 'var(--error-color-high, #c44)' :
				'var(--border-color-medium, currentColor)';
			const dot = card.state === true ? 'var(--success-color-high, #299d55)' :
				warning ? 'var(--warn-color-high, #c58b22)' :
				card.state === false ? 'var(--error-color-high, #c44)' :
				'var(--text-color-medium, #888)';
			const checkPeerId = card.peerId || card.checkPeerId;
			const peerCheckItems = checkPeerId ? Object.keys(cardChecks).filter(function(key) {
				return key.indexOf(selectedNetworkId + '|' + checkPeerId + '|') === 0;
				}).map(function(key) { return cardChecks[key]; }) : [];
			const peerChecks = peerCheckItems.reduce(function(result, item) {
				if (item.ping != null) result.ping = item.ping;
				if (item.nud) result.nud = item.nud;
				return result;
			}, {});
			const checkRunning = peerCheckItems.some(function(item) {
				return item.ping === 'running' || item.nud === 'running';
			});
			const checkFailed = peerCheckItems.some(function(item) {
				return item.nud === 'FAILED' || item.nud === 'ERROR' || item.ping === false;
			});
			const checkPassed = peerCheckItems.some(function(item) {
				return item.nud === 'REACHABLE' || item.nud === 'STALE' ||
					item.nud === 'DELAY' || item.ping === true;
			});
			const cardFill = card.selected ? 'var(--dark-primary)' : checkRunning ? 'var(--warn-color-low, rgba(197,139,34,0.16))' :
				checkFailed ? 'var(--error-color-low, rgba(196,68,68,0.12))' :
				checkPassed ? 'var(--success-color-low, rgba(41,157,85,0.12))' :
				'var(--background-color-high, transparent)';
			const cardRect = svgElement('rect', {
				x: card.x, y: card.y, width: card.width, height: card.height,
				rx: isPeer ? L.peerCardRadius : (card.kind === 'network' ? 16 : L.squareCardRadius),
				fill: cardFill,
				stroke: stroke, 'stroke-width': L.cardStrokeWidth,
				'stroke-dasharray': card.offline ? '5 4' : null
			}, null);
			if (peerChecks) {
				const parts = [];
				if (peerChecks.ping != null && peerChecks.ping !== 'running')
					parts.push('ICMP: ' + (peerChecks.ping ? 'reply' : 'no reply'));
				if (peerChecks.nud && peerChecks.nud !== 'running')
					parts.push('NUD: ' + peerChecks.nud);
				if (parts.length)
					cardRect.appendChild(svgElement('title', {}, parts.join(' | ')));
			}
			group.appendChild(cardRect);
			if (card.kind === 'network') {
				const networkIcon = makeNetworkIcon(card.iconIndex, L.networkIconSize);
				networkIcon.setAttribute('x', card.x + L.networkIconOffsetX);
				networkIcon.setAttribute('y', card.y + L.networkIconOffsetY);
				group.appendChild(networkIcon);
			}
			else if (isPeer || isLocal) {
				const deviceIcon = makeDeviceIcon(card.iconIndex, L.deviceIconSize);
				deviceIcon.setAttribute('x', card.x + L.deviceIconOffsetX);
				deviceIcon.setAttribute('y', card.y + L.deviceIconOffsetY);
				group.appendChild(deviceIcon);
				if (isPeer) {
					group.appendChild(svgElement('circle', {
						cx: card.x + L.dotOffsetX, cy: card.y + L.dotOffsetY, r: L.dotRadius, fill: dot,
						stroke: 'var(--background-color-high,#fff)', 'stroke-width': 1
					}, null));
				}
			}
			let badgeText = '';
			let badgeColor = '';
			let badgeWidth = 0;
			if (card.offline) {
				badgeText = 'OFFLINE';
				badgeColor = 'var(--text-color-medium, #888)';
				badgeWidth = 58 * TOPOLOGY_SCALE;
			}
			else if (card.role === 'PLANET' || card.role === 'LEAF') {
				badgeText = card.role;
				badgeColor = card.role === 'PLANET' ? L.planetBadgeColor : L.leafBadgeColor;
				badgeWidth = card.role === 'PLANET' ? L.planetBadgeWidth : L.leafBadgeWidth;
			}
			else if (isLocal) {
				badgeText = 'LOCAL';
				badgeColor = L.localBadgeColor;
				badgeWidth = 48 * TOPOLOGY_SCALE;
			}
			else if (card.kind === 'network') {
				badgeText = card.status;
				badgeColor = card.state === true ? L.networkBadgeColor :
					card.state === false ? 'var(--error-color-high, #b44)' :
					card.state === 'warn' ? 'var(--warn-color-high, #c58b22)' : 'var(--text-color-medium, #777)';
				badgeWidth = Math.min(112 * TOPOLOGY_SCALE, Math.max(38 * TOPOLOGY_SCALE, (badgeText.length * 5.5 + 14) * TOPOLOGY_SCALE));
			}
			if (badgeText) {
				const badgeX = card.x + card.width - badgeWidth - L.roleBadgeRight;
				group.appendChild(svgElement('rect', {
					x: badgeX, y: card.y + L.roleBadgeTop,
					width: badgeWidth, height: L.roleBadgeHeight, rx: 4,
					fill: badgeColor
				}, null));
				group.appendChild(svgElement('text', {
					x: badgeX + badgeWidth / 2,
					y: card.y + L.roleBadgeTop + L.roleBadgeHeight - L.roleBadgeTextBaselineOffset,
					'font-size': L.roleBadgeFont,
					'font-weight': 700,
					'fill': '#ffffff',
					'text-anchor': 'middle'
				}, badgeText));
			}
			const titleX = card.x + (isPeer || isLocal ? L.peerTitleLeftOffset :
				card.kind === 'network' ? L.networkTitleLeftOffset : L.squareTitleLeftOffset);
			const titleElement = addText(group, titleX, card.y + L.titleTopOffset, card.titleLines, {
				fill: 'var(--text-color-high, currentColor)',
				'font-size': titleFont, 'font-weight': card.peerId && (!card.alias || card.alias === _('Unknown')) ? 400 : 600,
				'cursor': card.peerId ? 'pointer' : null
			}, titleLineHeight);
			if (card.peerId) {
				titleElement.appendChild(svgElement('title', {}, _('Click to edit peer alias')));
				titleElement.addEventListener('click', function(ev) {
					ev.preventDefault();
					ev.stopPropagation();
					editPeerAlias(card.peerId, card.alias);
				});
			}

			const addressStartY = card.y + L.cardTextTopOffset + card.titleLines.length * titleLineHeight;
			if (card.iface) {
				group.appendChild(svgElement('text', {
					x: card.x + L.networkTitleLeftOffset,
					y: card.y + card.height - 9,
					fill: 'var(--text-color-medium, currentColor)',
					'font-size': detailFont - 1,
					'text-anchor': 'start'
				}, card.iface));
			}
			if (isLocal) {
				const onlineBadgeWidth = 48 * TOPOLOGY_SCALE;
				const onlineBadgeY = card.y + L.roleBadgeTop + L.roleBadgeHeight + 6;
				group.appendChild(svgElement('rect', {
					x: card.x + card.width - onlineBadgeWidth - L.roleBadgeRight,
					y: onlineBadgeY,
					width: onlineBadgeWidth, height: L.roleBadgeHeight, rx: 4,
					fill: L.networkBadgeColor
				}, null));
				group.appendChild(svgElement('text', {
					x: card.x + card.width - onlineBadgeWidth / 2 - L.roleBadgeRight,
					y: onlineBadgeY + L.roleBadgeHeight - L.roleBadgeTextBaselineOffset,
					'font-size': L.roleBadgeFont, 'font-weight': 700,
					'fill': '#ffffff', 'text-anchor': 'middle'
				}, 'ONLINE'));
			}

			function renderAddressRow(entries, index) {
				const y = addressStartY + index * card.ipLineHeight;
				const available = entries.filter(function(entry) { return entry.ip; });
				const primary = available.find(function(entry) {
					const key = selectedNetworkId + '|' + card.peerId + '|' + entry.ip;
					return pingInFlight[key] || pingResults[key];
				}) || available.find(function(entry) { return entry.source === 'observed'; }) || available[0];
				const pingKey = primary ? selectedNetworkId + '|' + card.peerId + '|' + primary.ip : '';
				const previous = pingKey ? pingResults[pingKey] : null;
				const inFlight = pingKey ? pingInFlight[pingKey] === true : false;
				const marker = inFlight ? '…' : previous ? (previous.received > 0 ? '✓' : '×') : '';
				if (marker) {
					group.appendChild(svgElement('text', {
						x: card.x + L.dotOffsetX,
						y: y,
						fill: inFlight ? 'var(--warn-color-high, #c58b22)' :
							previous.received > 0 ? 'var(--success-color-high, #299d55)' : 'var(--error-color-high, #c44)',
						'font-size': detailFont - 1,
						'font-weight': 700,
						'text-anchor': 'middle'
					}, marker));
				}
				if (available.length) {
					const addressText = svgElement('text', {
						x: card.x + L.peerIpOffsetX,
						y: y,
						'font-size': detailFont
					}, null);
					addressText.appendChild(svgElement('title', {}, _('Click to ping this peer')));
					available.forEach(function(entry, entryIndex) {
						const entryKey = selectedNetworkId + '|' + card.peerId + '|' + entry.ip;
						const pingResult = pingResults[entryKey];
						const pingOk = pingResult && pingResult.received > 0;
						const span = svgElement('tspan', {
							fill: entry.source === 'observed' || pingOk ?
								'var(--success-color-high, #299d55)' : 'var(--text-color-medium, #888)',
							'font-weight': entry.source === 'observed' || pingOk ? 600 : 400,
							'cursor': 'pointer'
						}, (entryIndex ? ' / ' : '') + entry.ip);
						span.addEventListener('mouseenter', function() {
							cardRect.setAttribute('stroke', 'var(--success-color-high, #299d55)');
							cardRect.setAttribute('stroke-width', String(L.cardHoverStrokeWidth));
						});
						span.addEventListener('mouseleave', function() {
							cardRect.setAttribute('stroke', stroke);
							cardRect.setAttribute('stroke-width', String(L.cardStrokeWidth));
						});
						span.addEventListener('click', function(ev) {
							ev.preventDefault();
							ev.stopPropagation();
							const key = selectedNetworkId + '|' + card.peerId + '|' + entry.ip;
							if (pingInFlight[key])
								return;
							pingInFlight[key] = true;
							self.redrawTopology();
							callPingPeer(selectedNetworkId, card.peerId, entry.ip).then(function(res) {
								const result = res?.zerotier || res || {};
								if (result.error || result.result === 0)
									throw new Error(result.error || _('Ping failed'));
								pingResults[key] = {
									received: Number(result.received) || 0,
									avg: Number(result.avg_ms) || 0
								};
							}).catch(function(err) {
								pingResults[key] = { received: 0, error: true, message: String(err.message || err) };
							}).finally(function() {
				delete pingInFlight[key];
				self.redrawTopology();
			});
						});
						addressText.appendChild(span);
					});
					group.appendChild(addressText);
				}
				if (primary) {
					const stats = previous && previous.error ? '(' + _('Ping error') + ')' :
						inFlight ? '(' + _('Pinging...') + ')' :
						previous ? '(' + previous.received + '/' + PEER_PING_COUNT +
							(previous.avg > 0 ? ' · ' + previous.avg + ' ms' : '') + ')' : '';
					const statsText = svgElement('text', {
						x: card.x + card.width - L.pingStatsRightOffset,
						y: y,
						fill: inFlight ? 'var(--warn-color-high, #c58b22)' :
							previous && previous.error ? 'var(--error-color-high, #c44)' :
							previous && previous.received < PEER_PING_COUNT ? 'var(--warn-color-high, #c58b22)' :
							'var(--text-color-medium, currentColor)',
						'font-size': detailFont - 2,
						'text-anchor': 'end'
					}, stats);
					if (previous && previous.message)
						statsText.appendChild(svgElement('title', {}, previous.message));
					group.appendChild(statsText);
				}
			}
			renderAddressRow(card.knownIPv4s || [], 0);
			renderAddressRow(card.knownIPv6s || [], 1);
			let detailY = addressStartY + (isPeer ? 2 * card.ipLineHeight : 0);
			(card.localAddresses || []).forEach(function(address) {
				addText(group, titleX, detailY, [address], {
					fill: 'var(--success-color-high, #299d55)',
					'font-size': detailFont,
					'font-weight': 600
				}, detailLineHeight);
				detailY += detailLineHeight;
			});
			if (isLocal && card.version) {
				group.appendChild(svgElement('text', {
					x: card.x + card.width - L.pingStatsRightOffset,
					y: card.y + card.height - 8,
					fill: 'var(--text-color-medium, currentColor)',
					'font-size': detailFont - 2,
					'text-anchor': 'end'
				}, 'ZT: ' + card.version));
			}
			(card.detailRows || []).forEach(function(row) {
				const lines = Array.isArray(row) ? row : row.lines;
				const fontSize = !Array.isArray(row) && row.path ? detailFont - L.pathFontSizeReduction :
					!Array.isArray(row) && row.active ? detailFont - 1 : detailFont;
				addText(group, titleX, detailY, lines, {
					fill: 'var(--text-color-medium, currentColor)',
					'font-size': fontSize
				}, detailLineHeight);
				if (!Array.isArray(row) && row.active && card.version) {
					group.appendChild(svgElement('text', {
						x: card.x + card.width - L.pingStatsRightOffset,
						y: detailY,
						fill: 'var(--text-color-medium, currentColor)',
						'font-size': detailFont - 2,
						'text-anchor': 'end'
					}, 'ZT: ' + card.version));
				}
				detailY += Math.max(1, lines.length) * detailLineHeight;
			});
			if (card.kind === 'network') {
				group.style.cursor = 'pointer';
				group.addEventListener('click', function() {
					self._selectedNetworkId = card.networkId;
					self.redrawTopology();
				});
			}
			elements.push(group);
		}


		const offlineItems = memberList.filter(function(device) {
			const id = String(device.id || '').toLowerCase();
			return id !== nodeId.toLowerCase() && !peerIdSet[id];
		}).map(device=>({address:device.id,alias:device.name,ipv4:device.ipv4||'',ipv6:device.ipv6||'',icon_index:device.icon_index??0,offline:true}));
		const networkCards = networkList.map(function(item,index) {
			const card=makeCard(Object.assign({},item,{
				member_count:networkMemberCounts[item.network_id] || 0,
				peer_count:networkPeerCounts[item.network_id] || 0
			}),'network',index);
			card.networkId=item.network_id; card.selected=item.network_id===selectedNetworkId; return card;
		});
		const peerCards=peerList.filter(function(peer) {
			return !isEnabled(self._membersOnly) || !!memberIdSet[String(peer.address || '').toLowerCase()];
		}).map((p,i)=>makeCard(p,'peer',i));
		const offlineCards=offlineItems.map((p,i)=>makeCard(p,'member',i));
		const localAddresses=String(selectedNetwork.ip_address||'').split(/[\s,]+/).map(a=>a.replace(/\/[0-9]+$/,'')).filter(Boolean);
		const localDevice=deviceList.find(d=>String(d.id||'').toLowerCase()===nodeId.toLowerCase())||{};
		const localCard={x:centerX,y:topY,width:nodeWidth,height:Math.max(L.localCardMinHeightComfortable,L.cardBaseHeight+titleLineHeight+localAddresses.length*detailLineHeight),
			titleLines:wrapText(_('Me')+'  {'+nodeId+'}',L.localTitleMaxChars),detailRows:[],state:true,version:this._ztVersion||'',
			localAddresses:localAddresses,checkPeerId:nodeId,iconIndex:localDevice.icon_index??0,kind:'local',key:'local'};
		function stackCards(cards,startY){let y=startY==null?topY:startY;cards.forEach(c=>{c.y=y;y+=c.height+rowGap;});return Math.max(0,y-rowGap);}
		const networkBottom=stackCards(networkCards),peerBottom=stackCards(peerCards);
		const offlineBottom=stackCards(offlineCards,localCard.y+localCard.height+L.rowGap*2);
		const height=Math.max(networkBottom,peerBottom,localCard.y+localCard.height,offlineBottom,topY)+L.svgBottomPadding;
		networkCards.forEach(addCard); addCard(localCard); offlineCards.forEach(addCard); peerCards.forEach(addCard);
		const svg=svgElement('svg',{viewBox:'0 0 '+width+' '+height,role:'img','aria-label':_('ZeroTier network topology'),style:'display:block;width:100%;height:auto;color:var(--text-color-high,currentColor)'},null);
		elements.forEach(el=>svg.appendChild(el));
		const nodeName=String(localDevice.name||'').trim();
		const nodeLabel=nodeName&&nodeName!==nodeId?nodeName+' {'+nodeId+'}':nodeId;
		const summary=E('div',{class:'cbi-map-descr',style:'margin-top:1em;margin-bottom:0.65em'},_('%d joined networks · %d members · %d peers observed.').format(networkList.length,memberList.length,peerList.length)+' '+(selectedNetwork.name||'')+' · Node: '+nodeLabel);
		const note=E('div',{class:'cbi-map-descr'},_('Members are configured per network. Peers are live local VL1 observations associated with the selected network.'));
		const checkButton=E('button',{class:'btn cbi-button cbi-button-action',type:'button',click:function(){checkButton.disabled=true;self.checkDevices().finally(()=>checkButton.disabled=false);}},_('Check'));
		const discoverButton=E('button',{class:'btn cbi-button cbi-button-action',type:'button',title:_('Trigger Linux neighbor discovery'),click:function(){discoverButton.disabled=true;self.discoverDevices().finally(()=>discoverButton.disabled=false);}},'NUD');
		const manageButton=E('button',{class:'btn cbi-button cbi-button-action',type:'button',style:'margin-left:auto',click:function(){self.showDevicesManager(networkList,deviceList);}},_('Manage configured devices'));
		const membersOnly=makeMembersOnlyToggle(this);
		const actions=E('div',{style:'display:flex;align-items:center;gap:.5em;width:100%'},[checkButton,discoverButton,E('div',{style:'flex:1'}),manageButton]);
		const headers=E('div',{style:'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:'+(L.columnGap/width*100)+'%;padding:0 '+(L.outerGap/width*100)+'%;width:100%;box-sizing:border-box;align-items:center'},[
			E('div',{style:'text-align:center;font-size:'+(titleFont+L.columnHeaderFontIncrease)+'px;font-weight:600'},_('Joined networks')),
			actions,
			E('div',{style:'display:flex;flex-direction:column;align-items:center;gap:.2em'},[
				E('div',{style:'text-align:center;font-size:'+(titleFont+L.columnHeaderFontIncrease)+'px;font-weight:600'},_('Known peers')),membersOnly
			])
		]);
		const topologyFrame=E('div',{style:'overflow-x:auto;border:1px solid var(--border-color-medium);border-radius:6px;padding:0.65em 0;color:var(--text-color-high,inherit);background:var(--background-color-high,transparent)'},[headers,svg]);

		return E('div', {}, [ summary, topologyFrame, note ]);
	},

	redrawTopology() {
		const container = document.getElementById('zerotier-topology');
		if (container && this._topologyData) {
			const data = this._topologyData;
			container.replaceChildren(this.renderTopology(data.networks, data.peers, data.node, data.devices));
		}
	},

	discoverDevices() {
		const data = this._topologyData || {};
		const networkId = this._selectedNetworkId;
		const peers = (Array.isArray(data.peers) ? data.peers : []).filter(function(peer) {
			const ids = Array.isArray(peer.network_ids) ? peer.network_ids : [];
			const globalRole = /^(PLANET|MOON)$/.test(String(peer.role || '').toUpperCase());
			return ids.indexOf(this._selectedNetworkId) !== -1 || globalRole;
		}, this).map(function(peer) {
			const addresses = String(peer.ip_address || '').split(',').filter(function(entry) {
				return entry.indexOf('[' + this._selectedNetworkId + ']') !== -1;
			}, this);
			return Object.assign({}, peer, { ip_address: addresses.join(',') });
		}, this);
		const devices = (Array.isArray(data.devices) ? data.devices : []).filter(function(device) {
			return device.network_id === this._selectedNetworkId;
		}, this);
		const targets = [];
		const seen = {};

		function addTarget(node, address) {
			const ip = String(address || '').replace(/\/[0-9]+$/, '').trim();
			if (!/^[0-9a-fA-F:.]+$/.test(ip) || ip.length > 45)
				return;
			if (ip.indexOf(':') >= 0 && /^fe[89ab][0-9a-f]:/i.test(ip))
				return;
			const key = node + '|' + ip;
			if (seen[key] || targets.length >= 16)
				return;
			seen[key] = true;
			targets.push(networkId + '\t' + node + '\t' + ip);
		}

		peers.forEach(function(peer) {
			const node = String(peer.address || '').trim();
			if (!/^[0-9a-fA-F]{10}$/.test(node))
				return;
			String(peer.ip_address || '').split(',').forEach(function(entry) {
				const match = entry.match(/^\s*([0-9a-fA-F:.]+)(?:\/[0-9]+)?\s*\[/);
				if (match)
					addTarget(node, match[1]);
			});
			const member = devices.find(function(device) {
				return String(device.id || '').toLowerCase() === node.toLowerCase();
			});
			if (member) {
				addTarget(node, member.ipv4);
				addTarget(node, member.ipv6);
			}
		});

		devices.forEach(function(device) {
			const node = String(device.id || '').trim();
			if (!/^[0-9a-fA-F]{10}$/.test(node))
				return;
			addTarget(node, device.ipv4);
			addTarget(node, device.ipv6);
		});

		if (!targets.length) {
			ui.addNotification(null, E('p', {}, _('No peer IP addresses are available to check.')), 'info');
			return Promise.resolve();
		}

		const checks = this._cardChecks || (this._cardChecks = {});
		targets.forEach(function(target) {
			const parts = target.split('\t');
			const key = parts[0] + '|' + parts[1] + '|' + parts[2];
			checks[key] = checks[key] || {};
			delete checks[key].ping;
			checks[key].nud = 'running';
		});
		this.redrawTopology();

		return callProbeNeighbors(targets.join('\n')).then(L.bind(function(res) {
			const result = res?.zerotier || res || {};
			if (result.error || result.result === 0)
				throw new Error(result.error || _('Device check failed'));
			const results = Array.isArray(result.results) ? result.results : [];
			results.forEach(function(item) {
				const key = item.network + '|' + item.node + '|' + item.ip;
				checks[key] = checks[key] || {};
				checks[key].nud = item.accepted ? (item.state || 'PROBE') : 'ERROR';
			});
		}, this)).catch(function(err) {
			ui.addNotification(null, E('p', {}, _('Device check failed: %s').format(err.message || err)), 'error');
		}).finally(L.bind(function() {
			targets.forEach(function(target) {
				const parts = target.split('\t');
			const key = parts[0] + '|' + parts[1] + '|' + parts[2];
				if (checks[key] && checks[key].nud === 'running')
					checks[key].nud = 'UNKNOWN';
			});
			this.redrawTopology();
		}, this));
	},

	checkDevices() {
		const data = this._topologyData || {};
		const networkId = this._selectedNetworkId;
		const peers = (Array.isArray(data.peers) ? data.peers : []).filter(function(peer) {
			const ids = Array.isArray(peer.network_ids) ? peer.network_ids : [];
			const globalRole = /^(PLANET|MOON)$/.test(String(peer.role || '').toUpperCase());
			return ids.indexOf(this._selectedNetworkId) !== -1 || globalRole;
		}, this).map(function(peer) {
			const addresses = String(peer.ip_address || '').split(',').filter(function(entry) {
				return entry.indexOf('[' + this._selectedNetworkId + ']') !== -1;
			}, this);
			return Object.assign({}, peer, { ip_address: addresses.join(',') });
		}, this);
		const devices = (Array.isArray(data.devices) ? data.devices : []).filter(function(device) {
			return device.network_id === this._selectedNetworkId;
		}, this);
		const targets = [];
		const seen = {};

		function addTarget(node, address) {
			const ip = String(address || '').replace(/\/[0-9]+$/, '').trim();
			if (!/^[0-9a-fA-F:.]+$/.test(ip) || ip.length > 45)
				return;
			if (ip.indexOf(':') >= 0 && /^fe[89ab][0-9a-f]:/i.test(ip))
				return;
			const key = node + '|' + ip;
			if (seen[key] || targets.length >= 16)
				return;
			seen[key] = true;
			targets.push(networkId + '\t' + node + '\t' + ip);
		}

		peers.forEach(function(peer) {
			const node = String(peer.address || '').trim();
			if (!/^[0-9a-fA-F]{10}$/.test(node))
				return;
			String(peer.ip_address || '').split(',').forEach(function(entry) {
				const match = entry.match(/^\s*([0-9a-fA-F:.]+)(?:\/[0-9]+)?\s*\[/);
				if (match)
					addTarget(node, match[1]);
			});
			const member = devices.find(function(device) {
				return String(device.id || '').toLowerCase() === node.toLowerCase();
			});
			if (member) {
				addTarget(node, member.ipv4);
				addTarget(node, member.ipv6);
			}
		});

		devices.forEach(function(device) {
			const node = String(device.id || '').trim();
			if (!/^[0-9a-fA-F]{10}$/.test(node))
				return;
			addTarget(node, device.ipv4);
			addTarget(node, device.ipv6);
		});
		if (!targets.length) {
			ui.addNotification(null, E('p', {}, _('No peer IP addresses are available to check.')), 'info');
			return Promise.resolve();
		}

		const pingResults = this._pingResults || (this._pingResults = {});
		const pingInFlight = this._pingInFlight || (this._pingInFlight = {});
		const checks = this._cardChecks || (this._cardChecks = {});
		targets.forEach(function(target) {
			const parts = target.split('\t');
			pingInFlight[parts[0] + '|' + parts[1] + '|' + parts[2]] = true;
			const key = parts[0] + '|' + parts[1] + '|' + parts[2];
			checks[key] = checks[key] || {};
			delete checks[key].nud;
			checks[key].ping = 'running';
		});
		this.redrawTopology();

		return callPingPeers(targets.join('\n')).then(L.bind(function(res) {
			const result = res?.zerotier || res || {};
			if (result.error || result.result === 0)
				throw new Error(result.error || _('Device check failed'));
			const results = Array.isArray(result.results) ? result.results : [];
			results.forEach(function(item) {
				const key = item.network + '|' + item.node + '|' + item.ip;
				pingResults[key] = {
					received: Number(item.received) || 0,
					avg: Number(item.avg_ms) || 0
				};
				checks[key] = checks[key] || {};
				checks[key].ping = Number(item.received) > 0;
			});
			return new Promise(function(resolve) {
				window.setTimeout(resolve, 2000);
			}).then(function() {
				return this.refreshPeers();
			}.bind(this)).then(function() {
				return this.refreshTopology();
			}.bind(this));
		}, this)).catch(function(err) {
			ui.addNotification(null, E('p', {}, _('Device check failed: %s').format(err.message || err)), 'error');
		}).finally(L.bind(function() {
			targets.forEach(function(target) {
				const parts = target.split('\t');
				delete pingInFlight[parts[0] + '|' + parts[1] + '|' + parts[2]];
			const key = parts[0] + '|' + parts[1] + '|' + parts[2];
				if (checks[key] && checks[key].ping === 'running')
					checks[key].ping = false;
			});
			this.redrawTopology();
		}, this));
	},

	refreshTopology() {
		if (this._refreshTopologyPromise)
			return this._refreshTopologyPromise;

		const container = document.getElementById('zerotier-topology');
		if (!container || container.offsetParent === null)
			return Promise.resolve();

		const peerPromise = this._refreshPeersPromise ?
			this._refreshPeersPromise.then(function() {
				return { zerotier: { peers: this._lastPeers || [] } };
			}.bind(this)) :
			(Array.isArray(this._lastPeers) ?
				Promise.resolve({ zerotier: { peers: this._lastPeers } }) :
				callGetPeers().then(L.bind(function(res) {
					this._lastPeers = res?.zerotier?.peers || [];
					return res;
				}, this)));

		const versionPromise = this._ztVersion ?
			Promise.resolve({ zerotier: { version: this._ztVersion } }) : callGetVersion();

		const request = Promise.all([
			callGetNetworks(),
			peerPromise,
			this._ztStatus.getServiceStatus(),
			callGetDevices(),
			versionPromise
		]).then(L.bind(function(results) {
			this._topologyErrLogged = false;
			const networks = results[0]?.zerotier?.networks;
			const peers = results[1]?.zerotier?.peers;
			const node = results[2]?.node || '';
			const devices = results[3]?.zerotier?.devices || [];
			this._ztVersion = results[4]?.zerotier?.version || '';
			this._lastNetworks = Array.isArray(networks) ? networks : [];
			this._lastPeers = Array.isArray(peers) ? peers : [];
			this._topologyData = { networks: this._lastNetworks, peers: this._lastPeers, node: node, devices: devices };
			container.replaceChildren(this.renderTopology(networks, peers, node, devices));
		}, this)).catch(L.bind(function(err) {
			if (!this._topologyErrLogged) {
				this._topologyErrLogged = true;
				console.debug('luci-app-zerotier topology:', err);
			}
			container.replaceChildren(E('p', {}, _('Unable to load topology data.')));
		}, this));

		this._refreshTopologyPromise = request.finally(L.bind(function() {
			this._refreshTopologyPromise = null;
		}, this));
		return this._refreshTopologyPromise;
	},

	render(data) {
		const features = Array.isArray(data) ? data : [];
		this.qrFeature = hasFeature(features, 'qr');
		const status = new zt.status();
		this._ztStatus = status;
		const self = this;
		const qrOk = this.qrFeature;
		const m = new form.Map('zerotier');
		let s, o;

		s = m.section(form.NamedSection, 'global', 'zerotier', _('Global configuration'));

		o = s.option(form.Value, 'port', _('Listen port'), _('UDP port used by the ZeroTier service. Default is 9993, set to 0 for a random port.'));
		o.datatype = 'port';
		o.placeholder = '9993';

		o = s.option(form.Value, 'secret', _('Client secret'), _('ZeroTier identity secret for this node. Leave empty to generate one automatically on first start.'));
		o.password = true;

		o = s.option(form.Value, 'local_conf_path', _('Local config path'),
			_('Absolute path to the optional local.conf file.') + ' ' +
				'<a target="_blank" rel="noopener noreferrer" href="https://openwrt.org/docs/guide-user/services/vpn/zerotier#local_configuration_options">' +
				_('See documentation') +
				'</a>'
		);
		o.value('/etc/zerotier.conf');
		o.validate = validateAbsolutePath;

		o = s.option(form.Value, 'config_path', _('Config path'),
			_('Persistent configuration directory (to keep other configurations such as controller or moons, etc.).'));
		o.value('/etc/zerotier');
		o.validate = validateAbsolutePath;

		o = s.option(form.Flag, 'copy_config_path', _('Copy config path'),
			_('Copy the contents of the persistent configuration directory to memory instead of linking it, this avoids writing to flash.'));
		o.depends({ 'config_path': '', '!reverse': true });

		if (hasFeature(features, 'global_fw_allow_input')) {
			s.option(form.Flag, 'fw_allow_input', _('Allow input traffic'),
				_('Allow input traffic to the ZeroTier daemon.'));
		}

		s = m.section(form.GridSection, 'network', _('Network configuration'));
		s.modaltitle = function(section_id) {
			return section_id ? _('Network - %s').format(section_id) : _('New Network');
		};
		s.addremove = true;
		s.rowcolors = true;
		s.sortable = true;
		s.nodescriptions = true;

		if (hasFeature(features, 'network_enabled')) {
			o = s.option(form.Flag, 'enabled', _('Enable'), _('Join this ZeroTier network when the service is running.'));
			o.default = o.enabled;
			o.editable = true;
		}

		o = s.option(form.Value, 'id', _('Network ID'),
			_('A unique 16-digit hexadecimal identifier for a ZeroTier virtual network.') + ' ' +
				'<a target="_blank" rel="noopener noreferrer" href="https://docs.zerotier.com/glossary/#network-id">' +
				_('See documentation') +
				'</a>'
		);
		o.rmempty = false;
		o.width = '20%';
		o.maxlength = 16;
		o.datatype = 'and(hexstring,rangelength(16,16))';

		o.textvalue = function(section_id) {
			const opt = this;
			const id = this.cfgvalue(section_id) || '';
			if (!hasNetworkId(id))
				return '';

			const children = [
				E('span', { style: 'font-family:monospace' }, id)
			];

			if (qrOk) {
				children.push('\u00a0');
				children.push(makeQRButton(id, {
					getId: function() {
						return opt.cfgvalue(section_id) || id;
					}
				}));
			}

			return E('span', {}, children);
		};

		o = s.option(form.Flag, 'allow_managed', _('Allow managed IP/route'),
			_('Allow ZeroTier to set IP addresses and routes (local/private ranges only).'));
		o.default = o.enabled;
		o.editable = true;

		o = s.option(form.Flag, 'allow_global', _('Allow global IP/route'),
			_('Allow ZeroTier to set global/public/non-private IP addresses and routes.'));
		o.editable = true;

		o = s.option(form.Flag, 'allow_default', _('Allow default route'),
			_('Allow ZeroTier to set the default route on the system.'));
		o.editable = true;

		o = s.option(form.Flag, 'allow_dns', _('Allow DNS'),
			_('Allow ZeroTier to set DNS servers.'));
		o.editable = true;

		if (hasFeature(features, 'fw_allow_input')) {
			o = s.option(form.Flag, 'fw_allow_input', _('Allow input'),
				_('Allow input traffic from the ZeroTier network.'));
			o.editable = true;
		}

		if (hasFeature(features, 'fw_allow_forward')) {
			o = s.option(form.Flag, 'fw_allow_forward', _('Allow forward'),
				_('Allow forward traffic from/to the ZeroTier network.'));
			o.editable = true;

			o = s.option(widgets.DeviceSelect, 'fw_forward_ifaces', _('Forward interfaces'),
				_('Leave empty for all.'));
			o.multiple = true;
			o.noaliases = true;
			o.depends('fw_allow_forward', '1');
			o.modalonly = true;
		}

		if (hasFeature(features, 'fw_allow_masq')) {
			o = s.option(form.Flag, 'fw_allow_masq', _('Masquerading'),
				_('Enable network address and port translation (NAT) for outbound traffic for this network.'));
			o.editable = true;

			o = s.option(widgets.DeviceSelect, 'fw_masq_ifaces', _('Masquerade interfaces'),
				_('Leave empty for all.'));
			o.multiple = true;
			o.noaliases = true;
			o.depends('fw_allow_masq', '1');
			o.modalonly = true;
		}

		const tabConfig = E('li', { 'class': 'cbi-tab', 'data-tab': 'config' },
			E('a', { href: '#' }, _('Configuration')));
		const tabNetworks = E('li', { 'class': 'cbi-tab-disabled', 'data-tab': 'networks' },
			E('a', { href: '#' }, _('Networks Status')));
		const tabPeers = E('li', { 'class': 'cbi-tab-disabled', 'data-tab': 'peers' },
			E('a', { href: '#' }, _('Peers Status')));
		const tabTopology = E('li', { 'class': 'cbi-tab-disabled', 'data-tab': 'topology' },
			E('a', { href: '#' }, _('Devices')));
		const tabEvents = E('li', { 'class': 'cbi-tab-disabled', 'data-tab': 'events' },
			E('a', { href: '#' }, _('Events')));

		const tabMenu = E('ul', { 'class': 'cbi-tabmenu' }, [
			tabConfig,
			tabNetworks,
			tabPeers,
			tabTopology,
			tabEvents
		]);

		const panelConfig = E('div', {
			'data-tab': 'config',
			'data-tab-active': 'true'
		});

		const panelNetworks = E('div', {
			'id': 'zerotier-networks',
			'data-tab': 'networks',
			'data-tab-active': 'false',
			'style': 'display:none'
		}, [ E('div', {}, _('Loading…')) ]);

		const panelPeers = E('div', {
			'id': 'zerotier-peers',
			'data-tab': 'peers',
			'data-tab-active': 'false',
			'style': 'display:none'
		}, [ E('div', {}, _('Loading…')) ]);

		const panelTopology = E('div', {
			'id': 'zerotier-topology',
			'data-tab': 'topology',
			'data-tab-active': 'false',
			'style': 'display:none'
		}, [ E('div', {}, _('Loading…')) ]);
		const panelEvents = E('div', {
			'id': 'zerotier-events',
			'data-tab': 'events',
			'data-tab-active': 'false',
			'style': 'display:none'
		}, [ E('div', {}, _('Loading…')) ]);

		function switchTab(name) {
			const isConfig = (name === 'config');
			const isNetworks = (name === 'networks');
			const isPeers = (name === 'peers');
			const isTopology = (name === 'topology');
			const isEvents = (name === 'events');

			tabConfig.className = isConfig ? 'cbi-tab' : 'cbi-tab-disabled';
			tabNetworks.className = isNetworks ? 'cbi-tab' : 'cbi-tab-disabled';
			tabPeers.className = isPeers ? 'cbi-tab' : 'cbi-tab-disabled';
			tabTopology.className = isTopology ? 'cbi-tab' : 'cbi-tab-disabled';
			tabEvents.className = isEvents ? 'cbi-tab' : 'cbi-tab-disabled';

			panelConfig.setAttribute('data-tab-active', isConfig ? 'true' : 'false');
			panelNetworks.setAttribute('data-tab-active', isNetworks ? 'true' : 'false');
			panelPeers.setAttribute('data-tab-active', isPeers ? 'true' : 'false');
			panelTopology.setAttribute('data-tab-active', isTopology ? 'true' : 'false');
			panelEvents.setAttribute('data-tab-active', isEvents ? 'true' : 'false');

			panelConfig.style.display = isConfig ? '' : 'none';
			panelNetworks.style.display = isNetworks ? '' : 'none';
			panelPeers.style.display = isPeers ? '' : 'none';
			panelTopology.style.display = isTopology ? '' : 'none';
			panelEvents.style.display = isEvents ? '' : 'none';

			self.setSaveActionsVisible(isConfig);

			if (isNetworks)
				self.refreshNetworks();
			else if (isPeers)
				self.refreshPeers();
			else if (isTopology)
				self.refreshTopology();
			else if (isEvents) {
				self.refreshEvents();
				self.refreshEventsFromBackend();
			}
		}

		tabConfig.addEventListener('click', function(ev) {
			ev.preventDefault();
			switchTab('config');
		});

		tabNetworks.addEventListener('click', function(ev) {
			ev.preventDefault();
			switchTab('networks');
		});

		tabPeers.addEventListener('click', function(ev) {
			ev.preventDefault();
			switchTab('peers');
		});

		tabTopology.addEventListener('click', function(ev) {
			ev.preventDefault();
			switchTab('topology');
		});

		tabEvents.addEventListener('click', function(ev) {
			ev.preventDefault();
			switchTab('events');
		});

		return callGetUiState().catch(function(err) {
			console.debug('luci-app-zerotier getUiState:', err);
			return {};
		}).then(function(state) {
			self._membersOnly = isEnabled(state?.zerotier?.members_only);
			return Promise.all([
				status.render(),
				m.render()
			]);
		}).then(function(nodes) {
			panelConfig.appendChild(nodes[1]);
			const secretInput = panelConfig.querySelector('input[type="password"]');
			if (secretInput) {
				secretInput.setAttribute('autocomplete', 'new-password');
				secretInput.setAttribute('data-lpignore', 'true');
				secretInput.setAttribute('data-1p-ignore', 'true');
			}

			if (!self._statusHooked) {
				self._statusHooked = true;
				self._onStatusUpdated = function() {
					self.refreshNetworks();
					self.refreshPeers();
					self.refreshTopology();
				};
				document.addEventListener('zerotier-status-updated', self._onStatusUpdated);
			}

			poll.add(function() {
				self.refreshNetworks();
				return self.refreshPeers().then(function() {
					return self.refreshTopology();
				});
			}, 15);

			return E('div', {}, [
				nodes[0],
				tabMenu,
				panelConfig,
				panelNetworks,
				panelPeers,
				panelTopology,
				panelEvents
			]);
		});
	}
});
