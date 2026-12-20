import mongoose from 'mongoose';

const songSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  artist: {
    type: String,
    required: true,
    index: true
  },
  album: {
    type: String,
    default: 'Single'
  },
  albumId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Album'
  },
  duration: {
    type: String, // e.g. "3:42"
    default: '3:30'
  },
  durationSeconds: {
    type: Number,
    default: 210
  },
  audioUrl: {
    type: String,
    required: true
  },
  coverUrl: {
    type: String,
    required: true
  },
  genre: {
    type: String,
    default: 'Pop',
    index: true
  },
  releaseYear: {
    type: Number,
    default: 2024
  },
  lyrics: {
    type: String,
    default: ''
  },
  plays: {
    type: Number,
    default: 0
  },
  featured: {
    type: Boolean,
    default: false
  },
  trending: {
    type: Boolean,
    default: false
  },
  isPublished: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

songSchema.index({ title: 'text', artist: 'text', album: 'text' });
songSchema.index({ isPublished: 1, trending: -1, plays: -1 });
songSchema.index({ isPublished: 1, createdAt: -1 });

export default mongoose.model('Song', songSchema);
