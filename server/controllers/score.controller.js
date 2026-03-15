const Score = require('../models/Score');

// Mọi game: chỉ lưu điểm khi cao hơn best hiện tại (không cộng dồn)
exports.createScore = async (req, res) => {
  try {
    const { gameId, score } = req.body;
    if (!gameId || typeof score !== 'number') {
      return res.status(400).json({ message: 'Dữ liệu không hợp lệ' });
    }

    if (req.user) {
      const best = await Score.findOne({ gameId, userId: req.user.id })
        .sort({ score: -1 })
        .select('score')
        .lean();
      if (best && score <= best.score) {
        return res.status(200).json({ message: 'Điểm không tăng', score: best.score });
      }
    }

    const payload = {
      gameId,
      score
    };

    if (req.user) {
      payload.userId = req.user.id;
      payload.username = req.user.username;
    } else if (req.body.username) {
      payload.username = req.body.username;
    }

    const created = await Score.create(payload);
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

exports.getScoresByGame = async (req, res) => {
  try {
    const { gameId } = req.params;
    const scores = await Score.find({ gameId }).sort({ createdAt: -1 }).limit(50);
    res.json(scores);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

// Leaderboard: mỗi user 1 dòng, hiển thị điểm cao nhất (max), không cộng dồn
exports.getLeaderboard = async (req, res) => {
  try {
    const { gameId } = req.params;
    const list = await Score.aggregate([
      { $match: { gameId } },
      {
        $group: {
          _id: {
            $cond: [
              { $ne: ['$userId', null] },
              '$userId',
              { $concat: ['guest_', { $ifNull: ['$username', 'Anonymous'] }] }
            ]
          },
          totalScore: { $max: '$score' },
          username: { $first: '$username' }
        }
      },
      { $sort: { totalScore: -1 } },
      { $limit: 10 },
      { $project: { username: 1, score: '$totalScore', _id: 0 } }
    ]);
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Lỗi server' });
  }
};

