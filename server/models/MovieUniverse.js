import mongoose from 'mongoose';

const movieUniverseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    badge: {
      type: String,
      default: 'STUDIOS',
      trim: true
    },
    subtitle: {
      type: String,
      default: '',
      trim: true
    },
    logoUrl: {
      type: String,
      default: ''
    },
    backdropUrl: {
      type: String,
      default: ''
    },
    brandColor: {
      type: String,
      default: '#E62429'
    },
    accentColor: {
      type: String,
      default: '#EF4444'
    },
    filterKey: {
      type: String,
      required: true,
      trim: true
    },
    order: {
      type: Number,
      default: 0
    },
    isActive: {
      type: Boolean,
      default: true
    },
    tags: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true
  }
);

movieUniverseSchema.index({ order: 1, isActive: 1 });

export default mongoose.model('MovieUniverse', movieUniverseSchema);
