import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
  siteName: {
    type: String,
    default: 'VIBE'
  },
  tagline: {
    type: String,
    default: 'One platform. Every vibe.'
  },
  contactEmail: {
    type: String,
    default: 'contact@vibe.entertainment'
  },
  allowRegistration: {
    type: Boolean,
    default: true
  },
  maintenanceMode: {
    type: Boolean,
    default: false
  },
  defaultHeroTitle: {
    type: String,
    default: 'NEXT GENERATION ENTERTAINMENT'
  },
  featuredModulePriority: {
    type: [String],
    default: ['movies', 'anime', 'music', 'games']
  },
  providers: {
    youtubeApiKey: { type: String, default: '' },
    enableTmdb: { type: Boolean, default: false },
    enableJikan: { type: Boolean, default: true },
    enableFreeToGame: { type: Boolean, default: true }
  }
}, {
  timestamps: true
});

export default mongoose.model('Settings', settingsSchema);
