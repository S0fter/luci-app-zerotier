/* SPDX-License-Identifier: GPL-3.0-only
 *
 * Copyright (C) 2026 Ser9ei
 *
*/

'use strict';
'require baseclass';
'require rpc';
'require zerotier.status as zt';

const callGetDevices = rpc.declare({
	object: 'luci.zerotier',
	method: 'getDevices',
	expect: { '': {} }
});

const callGetPeers = rpc.declare({
	object: 'luci.zerotier',
	method: 'getPeers',
	expect: { '': {} }
});

return baseclass.extend({
	title: 'ZeroTier',

	load() {
		return Promise.all([
			new zt.status().getServiceStatus(),
			callGetDevices().catch(function() { return { zerotier: { devices: [] } }; }),
			callGetPeers().catch(function() { return { zerotier: { peers: [] } }; })
		]).then(function(results) {
			return {
				status: results[0] || {},
				devices: results[1]?.zerotier?.devices || [],
				peers: results[2]?.zerotier?.peers || []
			};
		});
	},

	render(data) {
		try {
			const st = data?.status || {};
			const devices = Array.isArray(data?.devices) ? data.devices : [];
			const peers = Array.isArray(data?.peers) ? data.peers : [];
			const online = {};
			peers.forEach(function(peer) {
				if (peer.address && peer.path_active === true)
					online[String(peer.address).toLowerCase()] = true;
			});
			const localId = String(st.node || '').match(/^[0-9a-f]{10}/i);
			if (st.running && localId)
				online[localId[0].toLowerCase()] = true;
			const onlineMembers = devices.filter(function(device) {
				return online[String(device.id || '').toLowerCase()] === true;
			}).length;
			const membersInfo = onlineMembers + '/' + devices.length;
			const nodeInfo = st.node || '-';
			const networksInfo = st.networks || '-';

			let serviceStatus = st.running ? _('Active') : _('Inactive');
			if (st.running && (!st.configEnabled || !st.enabled))
				serviceStatus += ' (' + _('Disabled') + ')';

			return E('table', {
				'class': 'table',
				'id': 'zerotier_status_table'
			}, [
				E('tr', { 'class': 'tr table-titles' }, [
					E('th', { 'class': 'th' }, _('Service Status')),
					E('th', { 'class': 'th' }, _('Node')),
					E('th', { 'class': 'th' }, _('Networks')),
					E('th', { 'class': 'th' }, _('Members'))
				]),
				E('tr', { 'class': 'tr' }, [
					E('td', { 'class': 'td' }, serviceStatus),
					E('td', { 'class': 'td' }, nodeInfo),
					E('td', { 'class': 'td' }, networksInfo),
					E('td', { 'class': 'td' }, membersInfo)
				])
			]);
		}
		catch (e) {
			return E('div', { 'class': 'alert-message warning' },
				_('Unable to retrieve ZeroTier status'));
		}
	}
});
