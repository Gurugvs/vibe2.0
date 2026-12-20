import mongoose from 'mongoose';

const playbackHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  song: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Song',
    required: true
  },
  playedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

playbackHistorySchema.index({ user: 1, playedAt: -1 });

export default mongoose.model('PlaybackHistory', playbackHistorySchema);
