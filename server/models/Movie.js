import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  description: {
    type: String,
    required: true
  },
  releaseYear: {
    type: Number,
    required: true
  },
  duration: {
    type: String, // e.g. "2h 28m" or "148 min"
    default: "120 min"
  },
  durationMinutes: {
    type: Number,
    default: 120
  },
  genres: [{
    type: String,
    index: true
  }],
  studio: {
    type: String,
    default: 'Warner Bros. Pictures',
    index: true
  },
  universe: {
    type: String,
    default: null,
    index: true
  },
  series: {
    type: String,
    default: null,
    index: true
  },
  seriesOrder: {
    type: Number,
    default: 1
  },
  contentType: {
    type: String,
    enum: ['movie', 'series'],
    default: 'movie',
    index: true
  },
  seasons: [{
    seasonNumber: { type: Number, default: 1 },
    title: { type: String, default: 'Season 1' },
    episodes: [{
      episodeNumber: { type: Number, default: 1 },
      title: { type: String, default: '' },
      duration: { type: String, default: '' },
      videoUrl: { type: String, default: '' },
      thumbnail: { type: String, default: '' }
    }]
  }],
  director: {
    type: String,
    default: 'Unknown'
  },
  directorImage: {
    type: String,
    default: ''
  },
  directorRole: {
    type: String,
    default: 'Director & Writer'
  },
  directorDetails: {
    type: String,
    default: 'Screenplay & Direction'
  },
  cast: [{
    type: String
  }],
  castMembers: [{
    name: { type: String, required: true },
    role: { type: String, default: 'Starring Artist' },
    character: { type: String, default: '' },
    image: { type: String, default: '' },
    department: { type: String, default: 'Acting' }
  }],
  posterUrl: {
    type: String,
    required: true
  },
  backdropUrl: {
    type: String,
    required: true
  },
  screenshots: [{
    type: String
  }],
  rating: {
    type: Number,
    default: 8.5
  },
  ratingSource: {
    type: String,
    default: 'IMDb'
  },
  trailerUrl: {
    type: String,
    default: ''
  },
  videoUrl: {
    type: String, // Authorized stream URL (Optional)
    default: ''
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

movieSchema.index({ title: 'text', description: 'text', director: 'text' });

export default mongoose.model('Movie', movieSchema);
