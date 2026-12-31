export const slugify = (value = '') =>
    String(value)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 80);

export const isSafeHref = (value) => {
    if (typeof value !== 'string') return false;
    const trimmed = value.trim();
    if (!trimmed) return false;
    if (trimmed.startsWith('#') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
        return true;
    }
    try {
        const parsed = new URL(trimmed);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
        return false;
    }
};

export const isSafeGoogleMapsEmbedUrl = (value) => {
    if (typeof value !== 'string') return false;
    try {
        const parsed = new URL(value.trim());
        return (
            parsed.protocol === 'https:' &&
            (parsed.hostname === 'www.google.com' || parsed.hostname === 'maps.google.com') &&
            parsed.pathname.startsWith('/maps')
        );
    } catch {
        return false;
    }
};

export const stripDangerousKeys = (input) => {
    if (Array.isArray(input)) {
        return input.map(stripDangerousKeys);
    }
    if (input && typeof input === 'object' && !(input instanceof Date)) {
        const clean = {};
        for (const [key, val] of Object.entries(input)) {
            if (key.startsWith('$') || key.includes('.') || key === '__proto__' || key === 'constructor' || key === 'prototype') {
                continue;
            }
            clean[key] = stripDangerousKeys(val);
        }
        return clean;
    }
    return input;
};

export const csvEscape = (value) => {
    const str = value === null || value === undefined ? '' : String(value);
    // Neutralize CSV formula injection (=, +, -, @, tab, CR)
    const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
};
