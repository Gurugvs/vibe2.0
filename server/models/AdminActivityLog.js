import mongoose from 'mongoose';

const adminActivityLogSchema = new mongoose.Schema({
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String, // e.g., 'CREATE_MOVIE', 'UPDATE_SETTINGS', 'SUSPEND_USER'
    required: true
  },
  targetType: {
    type: String,
    enum: ['Movie', 'Anime', 'Song', 'Album', 'Game', 'User', 'Settings', 'Banner', 'Category', 'Section'],
    required: true
  },
  targetId: {
    type: String,
    default: ''
  },
  details: {
    type: Object,
    default: {}
  },
  ipAddress: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

export default mongoose.model('AdminActivityLog', adminActivityLogSchema);
