import express from 'express';
import {
  getDashboardOverview,
  getUsers,
  updateUserRole,
  toggleSuspendUser,
  getAnalytics,
  getSettings,
  updateSettings,
  getActivityLogs,
  getHomepageSections,
  updateHomepageSection,
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  testProviderConnection
} from '../controllers/adminController.js';
import {
  getAdminMovieUniverses,
  createMovieUniverse,
  updateMovieUniverse,
  deleteMovieUniverse
} from '../controllers/movieUniverseController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All admin routes require authentication and minimum 'moderator' or 'admin' role
router.use(protect);
router.use(authorize('moderator', 'content_manager', 'admin', 'super_admin'));

router.get('/dashboard', getDashboardOverview);
router.get('/analytics', getAnalytics);
router.get('/activity', getActivityLogs);

// User Management (Admin & Super Admin)
router.get('/users', authorize('admin', 'super_admin'), getUsers);
router.put('/users/:id/role', authorize('admin', 'super_admin'), updateUserRole);
router.put('/users/:id/suspend', authorize('admin', 'super_admin'), toggleSuspendUser);

// Settings (Super Admin only for sensitive changes)
router.get('/settings', getSettings);
router.put('/settings', authorize('admin', 'super_admin'), updateSettings);
router.post('/sources/test', authorize('admin', 'super_admin'), testProviderConnection);

// Homepage Sections & Banners
router.get('/homepage-sections', getHomepageSections);
router.put('/homepage-sections/:id', authorize('content_manager', 'admin', 'super_admin'), updateHomepageSection);

router.route('/banners')
  .get(getBanners)
  .post(authorize('content_manager', 'admin', 'super_admin'), createBanner);

router.route('/banners/:id')
  .put(authorize('content_manager', 'admin', 'super_admin'), updateBanner)
  .delete(authorize('content_manager', 'admin', 'super_admin'), deleteBanner);

// Categories
router.route('/categories')
  .get(getCategories)
  .post(authorize('content_manager', 'admin', 'super_admin'), createCategory);

router.route('/categories/:id')
  .put(authorize('content_manager', 'admin', 'super_admin'), updateCategory)
  .delete(authorize('content_manager', 'admin', 'super_admin'), deleteCategory);

// Cinematic Universe Bars (Admin Management)
router.route('/movie-universes')
  .get(getAdminMovieUniverses)
  .post(authorize('content_manager', 'admin', 'super_admin'), createMovieUniverse);

router.route('/movie-universes/:id')
  .put(authorize('content_manager', 'admin', 'super_admin'), updateMovieUniverse)
  .delete(authorize('content_manager', 'admin', 'super_admin'), deleteMovieUniverse);

export default router;
