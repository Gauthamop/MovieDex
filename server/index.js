const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const MovieInteraction = require('./models/MovieInteraction');

const app = express();
const server = http.createServer(app);

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  methods: ['GET', 'POST']
}));
app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

const { MongoMemoryServer } = require('mongodb-memory-server');

async function connectDB() {
  let uri = process.env.MONGODB_URI;
  if (!uri) {
    const mongoServer = await MongoMemoryServer.create();
    uri = mongoServer.getUri();
    console.log('No MONGODB_URI provided. Started in-memory MongoDB server.');
  }
  
  mongoose.connect(uri)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));
}

connectDB();

// --- Routes ---
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);

// --- REST API Endpoints ---
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Couch Matcher API is running' });
});

app.get('/api/movies/:id/interactions', async (req, res) => {
  try {
    let interaction = await MovieInteraction.findOne({ movieId: req.params.id });
    if (!interaction) {
      interaction = { movieId: req.params.id, likes: 0, dislikes: 0, reviews: [] };
    }
    res.json(interaction);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch interactions' });
  }
});

// --- Socket.io Setup ---
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // -- Phase 2.5: Movie Details Real-time Engagement --
  socket.on('join_movie', (movieId) => {
    socket.join(`movie_${movieId}`);
    console.log(`User ${socket.id} joined movie room: ${movieId}`);
  });

  socket.on('leave_movie', (movieId) => {
    socket.leave(`movie_${movieId}`);
  });

  socket.on('vote_movie', async ({ movieId, type }) => {
    try {
      const update = type === 'like' ? { $inc: { likes: 1 } } : { $inc: { dislikes: 1 } };
      const doc = await MovieInteraction.findOneAndUpdate(
        { movieId },
        update,
        { new: true, upsert: true }
      );
      // Broadcast the updated counts to everyone looking at this movie
      io.to(`movie_${movieId}`).emit('movie_voted', { likes: doc.likes, dislikes: doc.dislikes });
    } catch (err) {
      console.error('Vote error:', err);
    }
  });

  socket.on('add_review', async ({ movieId, review }) => {
    try {
      const doc = await MovieInteraction.findOneAndUpdate(
        { movieId },
        { $push: { reviews: review } },
        { new: true, upsert: true }
      );
      // Broadcast the newly added review
      const addedReview = doc.reviews[doc.reviews.length - 1];
      io.to(`movie_${movieId}`).emit('new_review', addedReview);
    } catch (err) {
      console.error('Review error:', err);
    }
  });

  // -- Phase 3: The Couch Matcher --
  socket.on('create_room', (callback) => {
    const roomCode = Math.floor(100000 + Math.random() * 900000).toString();
    socket.join(roomCode);
    console.log(`User ${socket.id} created and joined room: ${roomCode}`);
    if (typeof callback === 'function') callback({ roomCode });
  });

  socket.on('join_room', (roomCode, callback) => {
    const room = io.sockets.adapter.rooms.get(roomCode);
    if (room) {
      socket.join(roomCode);
      console.log(`User ${socket.id} joined room: ${roomCode}`);
      socket.to(roomCode).emit('user_joined', { userId: socket.id });
      if (typeof callback === 'function') callback({ success: true });
    } else {
      if (typeof callback === 'function') callback({ success: false, message: 'Room not found' });
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
