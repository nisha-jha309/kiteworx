import express from 'express';
import {
    getOverview,
    createPreviewToken,
    getSettingsAdmin,
    saveSettingsDraft,
    publishSettings,
    listSectionsAdmin,
    saveSectionDraft,
    publishSection,
    toggleSectionVisibility,
    reorderSections,
    workspacesAdmin,
    configurationsAdmin,
    amenitiesAdmin,
    galleryItemsAdmin,
    faqsAdmin,
    listGalleryCategories,
    createGalleryCategory,
    updateGalleryCategory,
    deleteGalleryCategory,
    reorderGalleryCategories,
    listRevisions,
    restoreRevision,
    publishAllDrafts,
} from '../controllers/adminContentController.js';
import { requireAuth, requireAdmin, csrfProtect } from '../middleware/auth.js';
import { adminApiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();
router.use(requireAuth, requireAdmin, adminApiLimiter, csrfProtect);

router.get('/overview', getOverview);
router.post('/preview-token', createPreviewToken);
router.post('/publish-all', publishAllDrafts);

// Site Settings
router.get('/settings', getSettingsAdmin);
router.put('/settings/draft', saveSettingsDraft);
router.post('/settings/publish', publishSettings);

// Page Sections
router.get('/sections', listSectionsAdmin);
router.patch('/sections/reorder', reorderSections);
router.put('/sections/:key/draft', saveSectionDraft);
router.post('/sections/:key/publish', publishSection);
router.patch('/sections/:key/visibility', toggleSectionVisibility);

// Reusable Collections
const mountCollection = (path, handlers) => {
    router.get(`/${path}`, handlers.list);
    router.post(`/${path}`, handlers.create);
    router.patch(`/${path}/reorder`, handlers.reorder);
    router.put(`/${path}/:id`, handlers.update);
    router.post(`/${path}/:id/publish`, handlers.publish);
    router.post(`/${path}/:id/unpublish`, handlers.unpublish);
    router.delete(`/${path}/:id`, handlers.remove);
};

mountCollection('workspaces', workspacesAdmin);
mountCollection('configurations', configurationsAdmin);
mountCollection('amenities', amenitiesAdmin);
mountCollection('gallery-items', galleryItemsAdmin);
mountCollection('faqs', faqsAdmin);

// Gallery Categories
router.get('/gallery-categories', listGalleryCategories);
router.post('/gallery-categories', createGalleryCategory);
router.patch('/gallery-categories/reorder', reorderGalleryCategories);
router.put('/gallery-categories/:id', updateGalleryCategory);
router.delete('/gallery-categories/:id', deleteGalleryCategory);

// Revisions
router.get('/revisions', listRevisions);
router.post('/revisions/:id/restore', restoreRevision);

export default router;
