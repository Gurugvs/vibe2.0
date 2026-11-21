import mongoose from 'mongoose';

const watchHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  itemType: {
    type: String,
    enum: ['movie', 'anime', 'song'],
    required: true
  },
  itemId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'itemRefModel'
  },
  itemRefModel: {
    type: String,
    required: true,
    enum: ['Movie', 'Anime', 'Song']
  },
  progressSeconds: {
    type: Number,
    default: 0
  },
  durationSeconds: {
    type: Number,
    default: 0
  },
  seasonNumber: {
    type: Number,
    default: 1
  },
  episodeNumber: {
    type: Number,
    default: 1
  },
  completed: {
    type: Boolean,
    default: false
  },
  lastWatchedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

watchHistorySchema.index({ user: 1, itemType: 1, itemId: 1 }, { unique: true });

export default mongoose.model('WatchHistory', watchHistorySchema);
