const mongoose = require('mongoose');

const scoreSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
    username: { type: String, required: false }, // fallback for guest scores
    gameId: { type: String, required: true }, // e.g. 'snake', 'flappybird'
    score: { type: Number, required: true }
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
);

module.exports = mongoose.model('Score', scoreSchema);

