const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  author: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  content: { type: String, required: true },
  isSpoiler: { type: Boolean, default: false },
  vibeTags: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

const movieInteractionSchema = new mongoose.Schema({
  movieId: { type: String, required: true, unique: true },
  likes: { type: Number, default: 0 },
  dislikes: { type: Number, default: 0 },
  reviews: [reviewSchema]
}, { timestamps: true });

module.exports = mongoose.model('MovieInteraction', movieInteractionSchema);
