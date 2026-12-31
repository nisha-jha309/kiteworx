let cachedPayload = null;
let cachedVersion = null;
let cachedAt = 0;

const TTL_MS = 60 * 1000; // 60s safety TTL; also invalidated immediately on any publish/reorder/replace

export const getCachedPublicSite = (currentVersion) => {
    if (!cachedPayload) return null;
    if (Date.now() - cachedAt > TTL_MS) return null;
    if (currentVersion !== undefined && cachedVersion !== currentVersion) return null;
    return cachedPayload;
};

export const setCachedPublicSite = (payload, version) => {
    cachedPayload = payload;
    cachedVersion = version;
    cachedAt = Date.now();
};

export const invalidatePublicSiteCache = () => {
    cachedPayload = null;
    cachedVersion = null;
    cachedAt = 0;
};
