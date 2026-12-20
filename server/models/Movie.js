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
    default: 'movie',
    trim: true,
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
  directorBio: {
    type: String,
    default: ''
  },
  cast: [{
    type: String
  }],
  castMembers: [{
    name: { type: String, required: true },
    role: { type: String, default: 'Starring Artist' },
    character: { type: String, default: '' },
    image: { type: String, default: '' },
    department: { type: String, default: 'Acting' },
    bio: { type: String, default: '' }
  }],
  crewMembers: [{
    name: { type: String, required: true },
    role: { type: String, default: 'Crew' },
    department: { type: String, default: 'Production' },
    image: { type: String, default: '' },
    details: { type: String, default: '' },
    bio: { type: String, default: '' }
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
  technicalSpecs: {
    videoResolution: { type: String, default: '1080p Full HD / 4K UHD' },
    videoDetails: { type: String, default: 'HEVC 10-bit color, 2.39:1 Anamorphic Cinema Scope' },
    audioFormat: { type: String, default: 'Dolby Digital 5.1' },
    audioDetails: { type: String, default: '192 Kbps Multi-channel Surround Sound' },
    spokenLanguages: { type: String, default: 'Tamil (Original)' },
    subtitleDetails: { type: String, default: 'English Subtitles [CC] • Telugu Dubbed' },
    productionBannerNote: { type: String, default: 'Official Studio Theatrical Release' }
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
movieSchema.index({ isPublished: 1, trending: -1, views: -1 });
movieSchema.index({ isPublished: 1, createdAt: -1 });

export default mongoose.model('Movie', movieSchema);
