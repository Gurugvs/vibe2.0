import User from '../models/User.js';
import Movie from '../models/Movie.js';
import Anime from '../models/Anime.js';
import Song from '../models/Song.js';
import Game from '../models/Game.js';
import Banner from '../models/Banner.js';
import Category from '../models/Category.js';
import HomepageSection from '../models/HomepageSection.js';
import AdminActivityLog from '../models/AdminActivityLog.js';
import Settings from '../models/Settings.js';
import UserLibrary from '../models/UserLibrary.js';
import { logAdminActivity } from '../utils/logger.js';
import { escapeRegex, pickFields, parsePagination, fetchWithTimeout } from '../utils/security.js';

const VALID_ROLES = new Set(['user', 'moderator', 'content_manager', 'admin', 'super_admin']);
const SECTION_ALLOWED_FIELDS = ['title', 'isEnabled', 'order', 'customHeading', 'itemLimit'];
const BANNER_ALLOWED_FIELDS = [
  'title', 'subtitle', 'tag', 'backdropUrl', 'posterUrl', 'videoUrl',
  'ctaText', 'ctaLink', 'secondaryText', 'secondaryLink', 'sectionType', 'isActive', 'order'
];
const CATEGORY_ALLOWED_FIELDS = ['name', 'slug', 'type', 'tagline', 'image', 'color', 'order', 'description', 'isActive'];

// @desc    Get Admin Dashboard Overview Metrics
// @route   GET /api/admin/dashboard
export const getDashboardOverview = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalMovies,
      totalAnime,
      totalMusic,
      totalGames,
      recentUsers,
      recentActivities,
      topMovies,
      topGames
    ] = await Promise.all([
      User.countDocuments(),
      Movie.countDocuments(),
      Anime.countDocuments(),
      Song.countDocuments(),
      Game.countDocuments(),
      User.find().select('name email role createdAt isSuspended avatar').sort({ createdAt: -1 }).limit(5),
      AdminActivityLog.find().populate('admin', 'name email').sort({ createdAt: -1 }).limit(8),
      Movie.find().sort({ views: -1 }).select('title views rating posterUrl').limit(5),
      Game.find().sort({ plays: -1 }).select('title plays rating thumbnail').limit(5)
    ]);

    const systemHealth = {
      database: 'Connected (MongoDB)',
      uptimeSeconds: Math.floor(process.uptime()),
      nodeVersion: process.version,
      memoryUsageMb: Math.round(process.memoryUsage().rss / 1024 / 1024)
    };

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalMovies,
          totalAnime,
          totalMusic,
          totalGames
        },
        recentUsers,
        recentActivities,
        topMovies,
        topGames,
        systemHealth
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users with search & pagination (Admin)
// @route   GET /api/admin/users
export const getUsers = async (req, res, next) => {
  try {
    const { search, role, page = 1, limit = 15 } = req.query;
    const query = {};

    if (role && role !== 'all') {
      query.role = role;
    }

    if (search) {
      const safeSearch = escapeRegex(String(search));
      query.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { email: { $regex: safeSearch, $options: 'i' } }
      ];
    }

    const { page: safePage, limit: safeLimit, skip } = parsePagination(page, limit, 20, 100);
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit);

    res.json({
      success: true,
      total,
      page: safePage,
      pages: Math.ceil(total / safeLimit),
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role (Admin)
// @route   PUT /api/admin/users/:id/role
export const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!role || !VALID_ROLES.has(role)) {
      return res.status(400).json({ success: false, message: 'Invalid or missing role specified.' });
    }

    if (String(req.params.id) === String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Cannot change your own role.' });
    }

    const targetUser = await User.findById(req.params.id);

    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Protection: Only super_admin can modify admin or super_admin accounts
    if ((targetUser.role === 'super_admin' || targetUser.role === 'admin') && req.user.role !== 'super_admin') {
      return res.status(403).json({ success: false, message: 'Only super_admin can modify admin accounts.' });
    }

    // Prevent non-super_admins from granting admin or super_admin
    if ((role === 'super_admin' || role === 'admin') && req.user.role !== 'super_admin') {
      return res.status(403).json({ success: false, message: 'Only super_admin can grant admin or super_admin roles.' });
    }

    targetUser.role = role;
    await targetUser.save();

    await logAdminActivity({
      adminId: req.user._id,
      action: 'UPDATE_USER_ROLE',
      targetType: 'User',
      targetId: targetUser._id,
      details: { email: targetUser.email, newRole: role },
      req
    });

    res.json({ success: true, message: 'User role updated', data: targetUser });
  } catch (error) {
    next(error);
  }
};

// @desc    Suspend or Reactivate user (Admin)
// @route   PUT /api/admin/users/:id/suspend
export const toggleSuspendUser = async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Cannot suspend your own account.' });
    }

    const targetUser = await User.findById(req.params.id);

    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (targetUser.role === 'super_admin') {
      return res.status(403).json({ success: false, message: 'Cannot suspend a super admin account.' });
    }

    if (targetUser.role === 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({ success: false, message: 'Only super_admin can suspend an admin account.' });
    }

    targetUser.isSuspended = !targetUser.isSuspended;
    await targetUser.save();

    await logAdminActivity({
      adminId: req.user._id,
      action: targetUser.isSuspended ? 'SUSPEND_USER' : 'REACTIVATE_USER',
      targetType: 'User',
      targetId: targetUser._id,
      details: { email: targetUser.email, isSuspended: targetUser.isSuspended },
      req
    });

    res.json({
      success: true,
      message: `User ${targetUser.isSuspended ? 'suspended' : 'reactivated'} successfully`,
      data: targetUser
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed platform analytics
// @route   GET /api/admin/analytics
export const getAnalytics = async (req, res, next) => {
  try {
    const [
      viewsAggregate,
      playsAggregate,
      libraryCount,
      genreStats
    ] = await Promise.all([
      Movie.aggregate([{ $group: { _id: null, totalViews: { $sum: '$views' } } }]),
      Song.aggregate([{ $group: { _id: null, totalPlays: { $sum: '$plays' } } }]),
      UserLibrary.countDocuments(),
      Movie.aggregate([
        { $unwind: '$genres' },
        { $group: { _id: '$genres', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 }
      ])
    ]);

    const totalViews = viewsAggregate[0]?.totalViews || 0;
    const totalPlays = playsAggregate[0]?.totalPlays || 0;

    res.json({
      success: true,
      data: {
        totalViews,
        totalPlays,
        libraryCount,
        topGenres: genreStats
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get system settings
// @route   GET /api/admin/settings
export const getSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }

    // Never leak actual secret keys
    const safeSettings = settings.toObject();
    if (safeSettings.providers?.youtubeApiKey) {
      safeSettings.providers.youtubeApiKey = '••••••••••••••••' + safeSettings.providers.youtubeApiKey.slice(-4);
    }

    res.json({ success: true, data: safeSettings });
  } catch (error) {
    next(error);
  }
};

// @desc    Update system settings
// @route   PUT /api/admin/settings
export const updateSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }

    const { siteName, tagline, contactEmail, allowRegistration, maintenanceMode, defaultHeroTitle, providers } = req.body;

    if (siteName !== undefined) settings.siteName = siteName;
    if (tagline !== undefined) settings.tagline = tagline;
    if (contactEmail !== undefined) settings.contactEmail = contactEmail;
    if (allowRegistration !== undefined) settings.allowRegistration = allowRegistration;
    if (maintenanceMode !== undefined) settings.maintenanceMode = maintenanceMode;
    if (defaultHeroTitle !== undefined) settings.defaultHeroTitle = defaultHeroTitle;

    if (providers) {
      if (providers.youtubeApiKey !== undefined && !String(providers.youtubeApiKey).startsWith('••••')) {
        settings.providers.youtubeApiKey = providers.youtubeApiKey;
      }
      if (providers.enableTmdb !== undefined) settings.providers.enableTmdb = providers.enableTmdb;
      if (providers.enableJikan !== undefined) settings.providers.enableJikan = providers.enableJikan;
      if (providers.enableFreeToGame !== undefined) settings.providers.enableFreeToGame = providers.enableFreeToGame;
    }

    await settings.save();

    await logAdminActivity({
      adminId: req.user._id,
      action: 'UPDATE_SETTINGS',
      targetType: 'Settings',
      targetId: settings._id,
      details: { siteName: settings.siteName },
      req
    });

    res.json({ success: true, message: 'Settings saved successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get activity logs
// @route   GET /api/admin/activity
export const getActivityLogs = async (req, res, next) => {
  try {
    const logs = await AdminActivityLog.find()
      .populate('admin', 'name email role')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
};

// @desc    Get homepage sections
// @route   GET /api/admin/homepage-sections
export const getHomepageSections = async (req, res, next) => {
  try {
    const sections = await HomepageSection.find().sort({ order: 1 }).limit(200);
    res.json({ success: true, data: sections });
  } catch (error) {
    next(error);
  }
};

// @desc    Update homepage section
// @route   PUT /api/admin/homepage-sections/:id
export const updateHomepageSection = async (req, res, next) => {
  try {
    const section = await HomepageSection.findByIdAndUpdate(
      req.params.id,
      pickFields(req.body, SECTION_ALLOWED_FIELDS),
      { new: true, runValidators: true }
    );
    if (!section) {
      return res.status(404).json({ success: false, message: 'Section not found' });
    }

    await logAdminActivity({
      adminId: req.user._id,
      action: 'UPDATE_SECTION',
      targetType: 'Section',
      targetId: section._id,
      details: { title: section.title, isEnabled: section.isEnabled, order: section.order },
      req
    });

    res.json({ success: true, data: section });
  } catch (error) {
    next(error);
  }
};

// @desc    Banners CRUD
// @route   GET /api/admin/banners
export const getBanners = async (req, res, next) => {
  try {
    const banners = await Banner.find().sort({ sectionType: 1, order: 1 }).limit(200);
    res.json({ success: true, data: banners });
  } catch (error) {
    next(error);
  }
};

export const createBanner = async (req, res, next) => {
  try {
    const banner = await Banner.create(pickFields(req.body, BANNER_ALLOWED_FIELDS));

    await logAdminActivity({
      adminId: req.user._id,
      action: 'CREATE_BANNER',
      targetType: 'Banner',
      targetId: banner._id,
      details: { title: banner.title },
      req
    });

    res.status(201).json({ success: true, data: banner });
  } catch (error) {
    next(error);
  }
};

export const updateBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findByIdAndUpdate(
      req.params.id,
      pickFields(req.body, BANNER_ALLOWED_FIELDS),
      { new: true, runValidators: true }
    );
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Banner not found' });
    }

    await logAdminActivity({
      adminId: req.user._id,
      action: 'UPDATE_BANNER',
      targetType: 'Banner',
      targetId: banner._id,
      details: { title: banner.title },
      req
    });

    res.json({ success: true, data: banner });
  } catch (error) {
    next(error);
  }
};

export const deleteBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Banner not found' });
    }
    await banner.deleteOne();

    await logAdminActivity({
      adminId: req.user._id,
      action: 'DELETE_BANNER',
      targetType: 'Banner',
      targetId: req.params.id,
      details: { title: banner.title },
      req
    });

    res.json({ success: true, message: 'Banner deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Categories CRUD
// @route   GET /api/admin/categories
export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ type: 1, name: 1 }).limit(200);
    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const category = await Category.create(pickFields(req.body, CATEGORY_ALLOWED_FIELDS));

    await logAdminActivity({
      adminId: req.user._id,
      action: 'CREATE_CATEGORY',
      targetType: 'Category',
      targetId: category._id,
      details: { name: category.name, type: category.type },
      req
    });

    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      pickFields(req.body, CATEGORY_ALLOWED_FIELDS),
      { new: true, runValidators: true }
    );
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    await logAdminActivity({
      adminId: req.user._id,
      action: 'UPDATE_CATEGORY',
      targetType: 'Category',
      targetId: category._id,
      details: { name: category.name },
      req
    });

    res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    await category.deleteOne();

    await logAdminActivity({
      adminId: req.user._id,
      action: 'DELETE_CATEGORY',
      targetType: 'Category',
      targetId: req.params.id,
      details: { name: category.name },
      req
    });

    res.json({ success: true, message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Test external metadata/video provider connection
// @route   POST /api/admin/sources/test
export const testProviderConnection = async (req, res, next) => {
  try {
    const { provider, apiKey: bodyKey } = req.body || {};
    const startedAt = Date.now();
    const settings = await Settings.findOne();

    if (provider === 'youtube') {
      const key = (bodyKey || settings?.providers?.youtubeApiKey || process.env.YOUTUBE_API_KEY || '').trim();
      if (!key) {
        return res.status(400).json({
          success: false,
          message: 'YouTube API key is not configured.'
        });
      }
      const ytUrl = `https://www.googleapis.com/youtube/v3/videos?part=id&id=dQw4w9WgXcQ&key=${encodeURIComponent(key)}`;
      const response = await fetchWithTimeout(ytUrl, {}, 6000);
      const latencyMs = Date.now() - startedAt;
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        return res.status(400).json({
          success: false,
          latencyMs,
          message: errData?.error?.message || `YouTube API returned HTTP ${response.status}`
        });
      }
      return res.json({ success: true, latencyMs, message: `Operational (${latencyMs}ms)` });
    }

    if (provider === 'jikan') {
      const response = await fetchWithTimeout('https://api.jikan.moe/v4/anime?q=naruto&limit=1', {}, 6000);
      const latencyMs = Date.now() - startedAt;
      if (!response.ok) {
        return res.status(502).json({ success: false, latencyMs, message: `Jikan returned HTTP ${response.status}` });
      }
      return res.json({ success: true, latencyMs, message: `Operational (${latencyMs}ms)` });
    }

    if (provider === 'freetogame') {
      const response = await fetchWithTimeout('https://www.freetogame.com/api/games?platform=browser', {}, 6000);
      const latencyMs = Date.now() - startedAt;
      if (!response.ok) {
        return res.status(502).json({ success: false, latencyMs, message: `FreeToGame returned HTTP ${response.status}` });
      }
      return res.json({ success: true, latencyMs, message: `Operational (${latencyMs}ms)` });
    }

    return res.status(400).json({ success: false, message: `Unsupported provider "${provider}"` });
  } catch (error) {
    next(error);
  }
};
