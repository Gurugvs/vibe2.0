import mongoose from 'mongoose';

const albumSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  artist: {
    type: String,
    required: true
  },
  coverUrl: {
    type: String,
    required: true
  },
  releaseYear: {
    type: Number,
    default: 2024
  },
  genre: {
    type: String,
    default: 'Pop'
  },
  description: {
    type: String,
    default: ''
  },
  songs: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Song'
  }]
}, {
  timestamps: true
});

export default mongoose.model('Album', albumSchema);
