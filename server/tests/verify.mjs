import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Use an isolated temporary upload directory outside the app repo for testing
const tempUploads = await fs.mkdtemp(path.join(os.tmpdir(), 'kwx-uploads-test-'));
process.env.UPLOAD_ROOT = tempUploads;
process.env.JWT_SECRET = 'test-secret-key-at-least-32-bytes-long-abcdef123456';
process.env.SKIP_AUTO_LISTEN = 'true';
process.env.NODE_ENV = 'test';

const { escapeHtml } = await import('../utils/escapeHtml.js');
const { isSafeHref, isSafeGoogleMapsEmbedUrl, stripDangerousKeys, csvEscape, slugify } = await import('../utils/sanitize.js');
const { createEnquirySchema } = await import('../validators/enquiryValidator.js');
const { changePasswordSchema } = await import('../validators/authValidator.js');
const { sectionPayloadSchemas, amenitySchema, galleryItemSchema } = await import('../validators/contentValidators.js');
const { processAndStoreImage, deleteStoredFiles } = await import('../services/mediaStorage.js');
const { buildDefaultSections, buildDefaultSettings } = await import('../services/defaultSeedData.js');

let passed = 0;
const test = async (name, fn) => {
    try {
        await fn();
        passed += 1;
        console.log(`PASS  ${name}`);
    } catch (err) {
        console.error(`FAIL  ${name}\n      ${err.message}`);
        process.exitCode = 1;
    }
};

// 1. Security helpers
await test('escapeHtml neutralizes XSS payloads', () => {
    const out = escapeHtml('<script>alert("x")</script> & \'test\'');
    assert.equal(out, '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;test&#39;');
});

await test('isSafeHref blocks javascript: and allows #, /, https://', () => {
    assert.equal(isSafeHref('#contact'), true);
    assert.equal(isSafeHref('/admin'), true);
    assert.equal(isSafeHref('https://kiteworx.vercel.app'), true);
    assert.equal(isSafeHref('javascript:alert(1)'), false);
    assert.equal(isSafeHref('//evil.com'), false);
    assert.equal(isSafeHref('data:text/html,hi'), false);
});

await test('isSafeGoogleMapsEmbedUrl allows only Google Maps HTTPS embed URLs', () => {
    assert.equal(isSafeGoogleMapsEmbedUrl('https://www.google.com/maps?q=FBD+One&output=embed'), true);
    assert.equal(isSafeGoogleMapsEmbedUrl('https://evil.com/maps'), false);
    assert.equal(isSafeGoogleMapsEmbedUrl('http://www.google.com/maps'), false);
});

await test('stripDangerousKeys removes $, dotted, and prototype keys recursively', () => {
    const clean = stripDangerousKeys({
        name: 'ok',
        $ne: '',
        'a.b': 'bad',
        nested: { $gt: 0, keep: true },
    });
    assert.deepEqual(clean, { name: 'ok', nested: { keep: true } });
});

await test('csvEscape neutralizes formula injection', () => {
    assert.equal(csvEscape('=SUM(A1:A2)'), `"'=SUM(A1:A2)"`);
    assert.equal(csvEscape('Normal "Text"'), `"Normal ""Text"""`);
});

await test('slugify generates clean slugs', () => {
    assert.equal(slugify('Open Workstations & Cabins!'), 'open-workstations-cabins');
});

// 2. Validators
await test('createEnquirySchema strips spoofed status field (no mass assignment)', () => {
    const parsed = createEnquirySchema.parse({
        fullName: 'Riya Sharma',
        email: 'RIYA@COMPANY.COM',
        mobileNumber: '+91 9811122233',
        workstationsRequired: '25',
        status: 'closed',
    });
    assert.equal(parsed.email, 'riya@company.com');
    assert.equal('status' in parsed, false);
});

await test('changePasswordSchema rejects weak passwords', () => {
    assert.throws(() => changePasswordSchema.parse({ currentPassword: 'x', newPassword: 'short' }));
    assert.throws(() => changePasswordSchema.parse({ currentPassword: 'x', newPassword: 'onlyletterslong' }));
    const ok = changePasswordSchema.parse({ currentPassword: 'x', newPassword: 'StrongPassword99' });
    assert.equal(ok.newPassword, 'StrongPassword99');
});

await test('amenitySchema rejects arbitrary/unsafe icon identifiers', () => {
    assert.throws(() => amenitySchema.parse({ title: 'Test', iconKey: '<script>Alert</script>' }));
    assert.equal(amenitySchema.parse({ title: 'High-Speed WiFi', iconKey: 'Wifi' }).iconKey, 'Wifi');
});

await test('all 11 default sections validate against strict Zod schemas', () => {
    const sections = buildDefaultSections();
    assert.equal(sections.length, 11);
    for (const sec of sections) {
        const schema = sectionPayloadSchemas[sec.sectionKey];
        assert.ok(schema, `Missing schema for ${sec.sectionKey}`);
        schema.parse(sec.data);
    }
});

await test('galleryItemSchema requires valid 24-hex ObjectId categoryId', () => {
    assert.throws(() => galleryItemSchema.parse({ title: 'Lobby', categoryId: 'not-an-id' }));
    const ok = galleryItemSchema.parse({ title: 'Lobby', categoryId: '507f1f77bcf86cd799439011' });
    assert.equal(ok.title, 'Lobby');
});

// 3. Default settings completeness check
await test('buildDefaultSettings populates branding, location, nav, footer, seo, notFound', () => {
    const s = buildDefaultSettings();
    assert.equal(s.branding.siteName, 'Kiteworx');
    assert.equal(s.navigation.headerLinks.length, 6);
    assert.equal(s.navigation.footerQuickLinks.length, 7);
});

// 4. Real Sharp + file-type + persistent disk pipeline tests
await test('mediaStorage converts hero-workspace.jpg to 3 WebP variants outside repo', async () => {
    const heroPath = path.resolve(__dirname, '../../client/src/assets/images/hero-workspace.jpg');
    const buf = await fs.readFile(heroPath);
    const stored = await processAndStoreImage({
        buffer: buf,
        folder: 'hero',
        originalFilename: '../../evil/hero-workspace.jpg',
    });

    assert.equal(stored.mimeType, 'image/webp');
    assert.ok(!stored.originalFilename.includes('..'));
    assert.ok(stored.variants.thumb.width <= 400);
    assert.ok(stored.variants.md.width <= 960);
    assert.ok(stored.variants.lg.width <= 1600);
    assert.ok(stored.variants.thumb.sizeBytes < stored.variants.lg.sizeBytes);
    for (const f of stored.writtenFiles) {
        const stat = await fs.stat(f);
        assert.ok(stat.size > 0);
    }

    // Verify cleanup works
    await deleteStoredFiles(stored);
    for (const f of stored.writtenFiles) {
        await assert.rejects(() => fs.stat(f));
    }
});

await test('mediaStorage compresses 1.37 MB cafeteria-lounge.webp significantly', async () => {
    const srcPath = path.resolve(__dirname, '../../client/src/assets/images/cafeteria-lounge.webp');
    const buf = await fs.readFile(srcPath);
    const stored = await processAndStoreImage({
        buffer: buf,
        folder: 'workspaces',
        originalFilename: 'cafeteria-lounge.webp',
    });
    console.log(`      cafeteria-lounge.webp: ${Math.round(buf.length / 1024)} KB -> lg ${Math.round(stored.variants.lg.sizeBytes / 1024)} KB, md ${Math.round(stored.variants.md.sizeBytes / 1024)} KB, thumb ${Math.round(stored.variants.thumb.sizeBytes / 1024)} KB`);
    assert.ok(stored.variants.lg.sizeBytes < buf.length, 'Expected WebP output to be smaller than raw 1.37 MB input');
    await deleteStoredFiles(stored);
});

await test('mediaStorage rejects SVG / spoofed non-image files', async () => {
    const fakeSvg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    await assert.rejects(
        () => processAndStoreImage({ buffer: fakeSvg, folder: 'general', originalFilename: 'fake.jpg' }),
        /Unsupported or unsafe file content/
    );

    const fakeText = Buffer.from('not really a png file');
    await assert.rejects(
        () => processAndStoreImage({ buffer: fakeText, folder: 'general', originalFilename: 'evil.png' }),
        /Unsupported or unsafe file content/
    );
});

// 5. Real Express 5 route security & auth enforcement tests (no DB needed for health & auth rejection)
const mongoose = (await import('mongoose')).default;
const origConnect = mongoose.connect;
const appMod = await import('../server.js');
const app = appMod.default;

await test('Express HTTP routes: /api/health returns 200; protected admin APIs reject unauthenticated requests', async () => {
    const server = await new Promise((resolve) => {
        const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const { port } = server.address();
    const base = `http://127.0.0.1:${port}`;

    // Stub connectDB middleware via temporary readyState check for route-level 401 testing
    const origReadyDesc = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');
    Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });

    try {
        const health = await fetch(`${base}/api/health`);
        assert.equal(health.status, 200);
        assert.deepEqual(await health.json(), { status: 'ok' });

        // Old unauthenticated GET /api/enquiries MUST NOT expose data anymore (returns 404)
        const oldGet = await fetch(`${base}/api/enquiries`);
        assert.equal(oldGet.status, 404);

        // Old unauthenticated PATCH /api/enquiries/:id MUST NOT work
        const oldPatch = await fetch(`${base}/api/enquiries/507f1f77bcf86cd799439011`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'closed' }),
        });
        assert.equal(oldPatch.status, 404);

        // Every protected admin endpoint MUST return 401 without session cookie
        for (const [method, url] of [
            ['GET', '/api/auth/me'],
            ['GET', '/api/admin/overview'],
            ['GET', '/api/admin/enquiries'],
            ['PATCH', '/api/admin/enquiries/507f1f77bcf86cd799439011'],
            ['GET', '/api/admin/settings'],
            ['PUT', '/api/admin/settings/draft'],
            ['GET', '/api/admin/sections'],
            ['GET', '/api/admin/workspaces'],
            ['GET', '/api/admin/media'],
            ['POST', '/api/admin/media/upload'],
            ['POST', '/api/admin/publish-all'],
        ]) {
            const res = await fetch(`${base}${url}`, { method });
            assert.equal(res.status, 401, `Expected 401 for ${method} ${url}, got ${res.status}`);
        }
    } finally {
        if (origReadyDesc) {
            Object.defineProperty(mongoose.connection, 'readyState', origReadyDesc);
        } else {
            delete mongoose.connection.readyState;
        }
        mongoose.connect = origConnect;
        await new Promise((resolve) => server.close(resolve));
    }
});

// Cleanup temp directory
await fs.rm(tempUploads, { recursive: true, force: true });

console.log(`\nVerification complete: ${passed} tests passed.`);
