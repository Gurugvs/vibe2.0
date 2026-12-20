import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  subtitle: {
    type: String,
    default: ''
  },
  tag: {
    type: String,
    default: 'FEATURED PREMIERE'
  },
  backdropUrl: {
    type: String,
    required: true
  },
  posterUrl: {
    type: String,
    default: ''
  },
  videoUrl: {
    type: String,
    default: ''
  },
  ctaText: {
    type: String,
    default: 'Watch Now'
  },
  ctaLink: {
    type: String,
    default: '/movies'
  },
  secondaryText: {
    type: String,
    default: 'More Details'
  },
  secondaryLink: {
    type: String,
    default: '/movies'
  },
  sectionType: {
    type: String,
    enum: ['home', 'movies', 'anime', 'music', 'games'],
    default: 'home'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  order: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

bannerSchema.index({ sectionType: 1, isActive: 1, order: 1 });

export default mongoose.model('Banner', bannerSchema);
