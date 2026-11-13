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
  director: {
    type: String,
    default: 'Unknown'
  },
  cast: [{
    type: String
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
    type: String, // Authorized stream URL or approved sample
    default: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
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
