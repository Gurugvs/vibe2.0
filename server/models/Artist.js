import mongoose from 'mongoose';

const artistSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  bio: {
    type: String,
    default: ''
  },
  avatarUrl: {
    type: String,
    required: true
  },
  bannerUrl: {
    type: String,
    default: ''
  },
  genres: [{
    type: String
  }],
  monthlyListeners: {
    type: Number,
    default: 1200000
  }
}, {
  timestamps: true
});

export default mongoose.model('Artist', artistSchema);
