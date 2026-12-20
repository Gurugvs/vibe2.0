import mongoose from 'mongoose';

const gameSchema = new mongoose.Schema({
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
  genre: {
    type: String,
    required: true,
    index: true
  },
  platform: {
    type: [String], // Web, PC, PlayStation, Xbox, Mobile, Nintendo Switch
    default: ['Web', 'PC']
  },
  rating: {
    type: Number,
    default: 9.0
  },
  thumbnail: {
    type: String,
    required: true
  },
  banner: {
    type: String,
    required: true
  },
  screenshots: [{
    type: String
  }],
  developer: {
    type: String,
    default: 'VIBE Studios'
  },
  publisher: {
    type: String,
    default: 'VIBE Interactive'
  },
  releaseYear: {
    type: Number,
    default: 2024
  },
  systemRequirements: {
    os: { type: String, default: 'Windows 10/11 64-bit or Modern Browser' },
    processor: { type: String, default: 'Intel Core i5-8400 / AMD Ryzen 5 2600' },
    memory: { type: String, default: '8 GB RAM' },
    graphics: { type: String, default: 'NVIDIA GeForce GTX 1060 6GB / WebGL 2.0' },
    storage: { type: String, default: '15 GB available space' }
  },
  recommendedRequirements: {
    os: { type: String, default: 'Windows 11 64-bit' },
    processor: { type: String, default: 'Intel Core i7-10700K / AMD Ryzen 7 5800X' },
    memory: { type: String, default: '16 GB RAM' },
    graphics: { type: String, default: 'NVIDIA GeForce RTX 3060 (8GB/12GB) / AMD Radeon RX 6600 XT' },
    storage: { type: String, default: 'SSD with 50 GB available space' }
  },
  launchUrl: {
    type: String,
    default: ''
  },
  downloadUrl: {
    type: String,
    default: ''
  },
  isEmbedded: {
    type: Boolean,
    default: true
  },
  gameType: {
    type: String,
    enum: ['playable_2048', 'playable_space_shooter', 'playable_cyber_runner', 'external', 'embed_url'],
    default: 'playable_2048'
  },
  embedCode: {
    type: String,
    default: ''
  },
  trailerUrl: {
    type: String,
    default: ''
  },
  steamUrl: {
    type: String,
    default: ''
  },
  streamUrl: {
    type: String,
    default: ''
  },
  canIRunItUrl: {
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

gameSchema.index({ title: 'text', description: 'text', genre: 'text' });
gameSchema.index({ isPublished: 1, trending: -1, plays: -1 });
gameSchema.index({ isPublished: 1, createdAt: -1 });

export default mongoose.model('Game', gameSchema);
