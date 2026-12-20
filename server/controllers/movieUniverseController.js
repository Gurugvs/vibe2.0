import mongoose from 'mongoose';
import MovieUniverse from '../models/MovieUniverse.js';
import { pickFields } from '../utils/security.js';

const UNIVERSE_ALLOWED_FIELDS = [
  'name', 'title', 'badge', 'subtitle', 'logoUrl', 'backdropUrl',
  'brandColor', 'accentColor', 'filterKey', 'order', 'isActive', 'tags'
];

const DEFAULT_UNIVERSES = [
  {
    name: 'Marvel Studios',
    title: 'Marvel Cinematic Universe',
    badge: 'MARVEL STUDIOS',
    subtitle: 'Avengers • Deadpool & Wolverine • X-Men • Spider-Verse',
    logoUrl: '/logos/marvel-studios.svg',
    backdropUrl: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=1920&q=80',
    brandColor: '#E62429',
    accentColor: '#EF4444',
    filterKey: 'Marvel Studios',
    order: 1,
    isActive: true,
    tags: ['Avengers', 'Deadpool & Wolverine', 'X-Men', 'Spider-Verse']
  },
  {
    name: 'DC Studios',
    title: 'DC Universe & Legends',
    badge: 'DC STUDIOS',
    subtitle: 'The Dark Knight Saga • Joker • Gotham Legends & DC Gods',
    logoUrl: '/logos/dc-studios.svg',
    backdropUrl: 'https://img.youtube.com/vi/EXeTwQWrcwY/maxresdefault.jpg',
    brandColor: '#0078F0',
    accentColor: '#3B82F6',
    filterKey: 'DC Studios',
    order: 2,
    isActive: true,
    tags: ['The Dark Knight Saga', 'Joker', 'Gotham Legends & DC Gods']
  }
];

// Helper to seed defaults only once on a fresh database
const ensureDefaults = async () => {
  const count = await MovieUniverse.countDocuments();
  if (count === 0) {
    const metaCol = mongoose.connection.collection('settings');
    const meta = await metaCol.findOne({ key: 'movie_universes_meta' });
    if (!meta?.seeded) {
      await MovieUniverse.insertMany(DEFAULT_UNIVERSES);
      await metaCol.updateOne(
        { key: 'movie_universes_meta' },
        { $set: { key: 'movie_universes_meta', seeded: true, seededAt: new Date() } },
        { upsert: true }
      );
    }
  }
};

// GET /api/movies/universes - Public: active universe bars sorted by order
export const getMovieUniverses = async (req, res, next) => {
  try {
    await ensureDefaults();
    const universes = await MovieUniverse.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
    res.status(200).json({ success: true, data: universes });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/movie-universes - Admin: all universe bars
export const getAdminMovieUniverses = async (req, res, next) => {
  try {
    await ensureDefaults();
    const universes = await MovieUniverse.find().sort({ order: 1, createdAt: 1 });
    res.status(200).json({ success: true, data: universes });
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/movie-universes - Admin: create new universe bar
export const createMovieUniverse = async (req, res, next) => {
  try {
    const {
      name,
      title,
      badge,
      subtitle,
      logoUrl,
      backdropUrl,
      brandColor,
      accentColor,
      filterKey,
      order,
      isActive,
      tags
    } = req.body;

    if (!name || !title || !filterKey) {
      return res.status(400).json({
        success: false,
        message: 'Name, title, and filterKey are required fields.'
      });
    }

    const existing = await MovieUniverse.findOne({ name: name.trim() });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `A universe bar with name "${name}" already exists.`
      });
    }

    const newUniverse = await MovieUniverse.create({
      name: name.trim(),
      title: title.trim(),
      badge: badge ? badge.trim() : 'STUDIOS',
      subtitle: subtitle ? subtitle.trim() : '',
      logoUrl: logoUrl || '',
      backdropUrl: backdropUrl || '',
      brandColor: brandColor || '#E62429',
      accentColor: accentColor || '#EF4444',
      filterKey: filterKey.trim(),
      order: Number(order) || 0,
      isActive: isActive !== false,
      tags: Array.isArray(tags) ? tags : typeof tags === 'string' ? tags.split(',').map((t) => t.trim()).filter(Boolean) : []
    });

    res.status(201).json({ success: true, data: newUniverse, message: 'Universe bar created successfully!' });
  } catch (err) {
    next(err);
  }
};

// PUT /api/admin/movie-universes/:id - Admin: update universe bar
export const updateMovieUniverse = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = pickFields(req.body, UNIVERSE_ALLOWED_FIELDS);

    if (typeof updateData.tags === 'string') {
      updateData.tags = updateData.tags.split(',').map((t) => t.trim()).filter(Boolean);
    }

    const updated = await MovieUniverse.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Universe bar not found' });
    }

    res.status(200).json({ success: true, data: updated, message: 'Universe bar updated successfully!' });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/movie-universes/:id - Admin: delete universe bar
export const deleteMovieUniverse = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await MovieUniverse.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Universe bar not found' });
    }

    // Mark as seeded so deleting the last bar does not auto-recreate defaults
    await mongoose.connection.collection('settings').updateOne(
      { key: 'movie_universes_meta' },
      { $set: { key: 'movie_universes_meta', seeded: true } },
      { upsert: true }
    );

    res.status(200).json({ success: true, message: `Universe bar "${deleted.name}" deleted successfully!` });
  } catch (err) {
    next(err);
  }
};
