import MovieUniverse from '../models/MovieUniverse.js';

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
    backdropUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1920&q=80',
    brandColor: '#0078F0',
    accentColor: '#3B82F6',
    filterKey: 'DC Studios',
    order: 2,
    isActive: true,
    tags: ['The Dark Knight Saga', 'Joker', 'Gotham Legends & DC Gods']
  }
];

// Helper to seed defaults if collection is empty
const ensureDefaults = async () => {
  const count = await MovieUniverse.countDocuments();
  if (count === 0) {
    await MovieUniverse.insertMany(DEFAULT_UNIVERSES);
  }
};

// GET /api/movies/universes - Public: active universe bars sorted by order
export const getMovieUniverses = async (req, res) => {
  try {
    await ensureDefaults();
    const universes = await MovieUniverse.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
    res.status(200).json({ success: true, data: universes });
  } catch (err) {
    console.error('[getMovieUniverses] Error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch universe bars', error: err.message });
  }
};

// GET /api/admin/movie-universes - Admin: all universe bars
export const getAdminMovieUniverses = async (req, res) => {
  try {
    await ensureDefaults();
    const universes = await MovieUniverse.find().sort({ order: 1, createdAt: 1 });
    res.status(200).json({ success: true, data: universes });
  } catch (err) {
    console.error('[getAdminMovieUniverses] Error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch admin universe bars', error: err.message });
  }
};

// POST /api/admin/movie-universes - Admin: create new universe bar
export const createMovieUniverse = async (req, res) => {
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
    console.error('[createMovieUniverse] Error:', err);
    res.status(500).json({ success: false, message: err.message || 'Failed to create universe bar' });
  }
};

// PUT /api/admin/movie-universes/:id - Admin: update universe bar
export const updateMovieUniverse = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    if (typeof updateData.tags === 'string') {
      updateData.tags = updateData.tags.split(',').map((t) => t.trim()).filter(Boolean);
    }

    const updated = await MovieUniverse.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Universe bar not found' });
    }

    res.status(200).json({ success: true, data: updated, message: 'Universe bar updated successfully!' });
  } catch (err) {
    console.error('[updateMovieUniverse] Error:', err);
    res.status(500).json({ success: false, message: err.message || 'Failed to update universe bar' });
  }
};

// DELETE /api/admin/movie-universes/:id - Admin: delete universe bar
export const deleteMovieUniverse = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await MovieUniverse.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Universe bar not found' });
    }

    res.status(200).json({ success: true, message: `Universe bar "${deleted.name}" deleted successfully!` });
  } catch (err) {
    console.error('[deleteMovieUniverse] Error:', err);
    res.status(500).json({ success: false, message: err.message || 'Failed to delete universe bar' });
  }
};
