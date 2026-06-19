const express = require('express');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Get user profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Toggle Favorite
router.post('/favorites', authMiddleware, async (req, res) => {
  try {
    const { movieId } = req.body;
    if (!movieId) return res.status(400).json({ error: 'movieId is required' });

    const user = await User.findById(req.user.userId);
    const index = user.favorites.indexOf(movieId);
    
    if (index === -1) {
      user.favorites.push(movieId);
    } else {
      user.favorites.splice(index, 1);
    }
    
    await user.save();
    res.json({ favorites: user.favorites });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Toggle Watchlist
router.post('/watchlist', authMiddleware, async (req, res) => {
  try {
    const { movieId } = req.body;
    if (!movieId) return res.status(400).json({ error: 'movieId is required' });

    const user = await User.findById(req.user.userId);
    const index = user.watchlist.indexOf(movieId);
    
    if (index === -1) {
      user.watchlist.push(movieId);
    } else {
      user.watchlist.splice(index, 1);
    }
    
    await user.save();
    res.json({ watchlist: user.watchlist });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
