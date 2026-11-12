import mongoose from 'mongoose';

const homepageSectionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  sectionKey: {
    type: String,
    required: true,
    unique: true
  },
  type: {
    type: String,
    enum: ['hero', 'movies', 'anime', 'music', 'games', 'continueWatching', 'recentlyPlayed', 'recommended'],
    required: true
  },
  isEnabled: {
    type: Boolean,
    default: true
  },
  order: {
    type: Number,
    default: 0
  },
  customHeading: {
    type: String,
    default: ''
  },
  itemLimit: {
    type: Number,
    default: 8
  }
}, {
  timestamps: true
});

export default mongoose.model('HomepageSection', homepageSectionSchema);
