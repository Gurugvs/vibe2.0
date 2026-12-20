import mongoose from 'mongoose';

const episodeSchema = new mongoose.Schema({
  episodeNumber: { type: Number, required: true },
  title: { type: String, required: true },
  duration: { type: String, default: '24 min' },
  durationMinutes: { type: Number, default: 24 },
  videoUrl: { type: String, default: '' },
  downloadUrl: { type: String, default: '' },
  thumbnail: { type: String, default: '' },
  synopsis: { type: String, default: '' }
});

const seasonSchema = new mongoose.Schema({
  seasonNumber: { type: Number, required: true, default: 1 },
  title: { type: String, default: 'Season 1' },
  episodes: [episodeSchema]
});

const animeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  altTitle: {
    type: String, // Japanese Romaji or English alternative
    default: ''
  },
  synopsis: {
    type: String,
    required: true
  },
  releaseYear: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['Ongoing', 'Completed', 'Upcoming'],
    default: 'Ongoing'
  },
  genres: [{
    type: String,
    index: true
  }],
  posterUrl: {
    type: String,
    required: true
  },
  backdropUrl: {
    type: String,
    required: true
  },
  rating: {
    type: Number,
    default: 8.9
  },
  totalEpisodes: {
    type: Number,
    default: 12
  },
  seasons: [seasonSchema],
  trailerUrl: {
    type: String,
    default: ''
  },
  episodeUrl: {
    type: String,
    default: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4'
  },
  downloadUrl: {
    type: String,
    default: ''
  },
  isPublished: {
    type: Boolean,
    default: true
  },
  featured: {
    type: Boolean,
    default: false
  },
  trending: {
    type: Boolean,
    default: false
  },
  views: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

animeSchema.index({ title: 'text', altTitle: 'text', synopsis: 'text' });
animeSchema.index({ isPublished: 1, trending: -1, views: -1 });
animeSchema.index({ isPublished: 1, createdAt: -1 });

export default mongoose.model('Anime', animeSchema);
