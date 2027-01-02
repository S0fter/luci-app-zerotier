# SPDX-License-Identifier: GPL-3.0-only
#
# Copyright (C) 2022 ImmortalWrt.org
# Copyright (C) 2026 Ser9ei

include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-zerotier
PKG_MAINTAINER:=S0fter
PKG_LICENSE:=GPL-3.0-only
PKG_VERSION:=1.2.4
UPSTREAM_PKG_RELEASE:=1
S0FTER_RELEASE:=18
S0FTER_PR_RELEASE:=47
PKG_RELEASE:=$(UPSTREAM_PKG_RELEASE).s0fter-r$(S0FTER_RELEASE)
PKG_PO_VERSION:=$(PKG_VERSION)-r$(PKG_RELEASE)

LUCI_TITLE:=LuCI for ZeroTier
LUCI_URL:=https://github.com/S0fter/luci-app-zerotier/
LUCI_DESCRIPTION:=Provides Web UI for ZeroTier Service.
LUCI_DEPENDS:=+zerotier

define luci_zerotier_set_version
	$(SED) 's|^readonly LUCI_ZEROTIER_VERSION=.*|readonly LUCI_ZEROTIER_VERSION="$(PKG_VERSION)-$(PKG_RELEASE)"|' \
		$(PKG_BUILD_DIR)/root/usr/libexec/rpcd/luci.zerotier
	$(SED) 's|UI_BUILD_VERSION|$(PKG_VERSION)-$(PKG_RELEASE)|' \
		$(PKG_BUILD_DIR)/htdocs/luci-static/resources/view/zerotier/overview.js
	cp $(PKG_BUILD_DIR)/htdocs/luci-static/resources/view/zerotier/overview.js \
		$(PKG_BUILD_DIR)/htdocs/luci-static/resources/view/zerotier/overview-r$(S0FTER_RELEASE)-$(S0FTER_PR_RELEASE).js
	$(SED) 's|"path": "zerotier/overview"|"path": "zerotier/overview-r$(S0FTER_RELEASE)-$(S0FTER_PR_RELEASE)"|' \
		$(PKG_BUILD_DIR)/root/usr/share/luci/menu.d/luci-app-zerotier.json
endef
Hooks/Prepare/Post += luci_zerotier_set_version

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature
