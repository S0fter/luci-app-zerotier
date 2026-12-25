ARG CONTAINER=ghcr.io/openwrt/sdk
ARG ARCH=mips_24kc
FROM $CONTAINER:$ARCH

# OpenWrt 24.10+ SDK images defer the large SDK archive download to setup.sh.
# Run it while building this image so Buildx can cache the populated SDK layer.
# Remove setup.sh so the upstream entrypoint does not download the SDK again.
RUN if [ -f setup.sh ]; then bash setup.sh && rm -f setup.sh; fi

LABEL "com.github.actions.name"="OpenWrt SDK"

COPY --chmod=0755 entrypoint.sh /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]
