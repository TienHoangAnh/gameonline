const mongoose = require('mongoose');

const gameSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true }, // e.g. 'snake'
    category: {
      type: String,
      enum: ['Arcade', 'Puzzle', 'Multiplayer', 'Casual', 'Board', 'Quiz', '3D Games'],
      required: true
    },
    thumbnail: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Game', gameSchema);

