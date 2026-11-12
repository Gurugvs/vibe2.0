import mongoose from 'mongoose';

const userLibrarySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  itemType: {
    type: String,
    enum: ['movie', 'anime', 'song', 'album', 'game'],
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
    enum: ['Movie', 'Anime', 'Song', 'Album', 'Game']
  },
  addedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

userLibrarySchema.index({ user: 1, itemType: 1, itemId: 1 }, { unique: true });

export default mongoose.model('UserLibrary', userLibrarySchema);
