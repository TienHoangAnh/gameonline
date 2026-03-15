const User = require('../models/User');
const Score = require('../models/Score');

function toProfileUser(user) {
  const u = user.toObject ? user.toObject() : user;
  const { password, ...rest } = u;
  return {
    id: rest._id,
    username: rest.username,
    email: rest.email,
    avatar: rest.avatar || '',
    phone: rest.phone || '',
    gender: rest.gender || '',
    dateOfBirth: rest.dateOfBirth || null,
    address: rest.address || '',
    favoriteGames: rest.favoriteGames || []
  };
}

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(toProfileUser(user));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { phone, gender, dateOfBirth, address } = req.body;
    const updates = {};
    if (phone !== undefined) updates.phone = String(phone).trim();
    if (gender !== undefined) updates.gender = ['', 'male', 'female', 'other'].includes(gender) ? gender : '';
    if (dateOfBirth !== undefined) updates.dateOfBirth = dateOfBirth ? new Date(dateOfBirth) : null;
    if (address !== undefined) updates.address = String(address).trim();

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(toProfileUser(user));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const HISTORY_PAGE_SIZE = 10;

exports.getHistory = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || HISTORY_PAGE_SIZE));
    const skip = (page - 1) * limit;

    const [scores, total] = await Promise.all([
      Score.find({ userId: req.user.id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Score.countDocuments({ userId: req.user.id })
    ]);

    const items = scores.map(({ gameId, score, createdAt }) => ({ gameId, score, createdAt }));
    const totalPages = Math.max(1, Math.ceil(total / limit));

    res.json({ items, total, page, totalPages });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.clearHistory = async (req, res) => {
  try {
    const result = await Score.deleteMany({ userId: req.user.id });
    res.json({ deleted: result.deletedCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('favoriteGames').lean();
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user.favoriteGames || []);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addFavorite = async (req, res) => {
  try {
    const { gameId } = req.body;
    if (!gameId || typeof gameId !== 'string') {
      return res.status(400).json({ message: 'Invalid gameId' });
    }
    const slug = gameId.trim();
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $addToSet: { favoriteGames: slug } },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user.favoriteGames || []);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.removeFavorite = async (req, res) => {
  try {
    const { gameId } = req.params;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $pull: { favoriteGames: gameId } },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user.favoriteGames || []);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
