'use client';

import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { ThumbsUp, ThumbsDown, LogIn } from 'lucide-react';
import ReviewCard from './ReviewCard';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

interface Review {
  _id?: string;
  author: string;
  rating: number;
  content: string;
  isSpoiler: boolean;
  vibeTags: string[];
}

interface InteractionData {
  likes: number;
  dislikes: number;
  reviews: Review[];
}

interface InteractionContextType {
  socket: Socket | null;
  data: InteractionData;
  hasVoted: boolean;
  handleVote: (type: 'like' | 'dislike') => void;
  hearts: { id: number; left: number }[];
  movieId: string;
}

const InteractionContext = createContext<InteractionContextType | null>(null);

export function MovieInteractionsProvider({ movieId, children }: { movieId: string; children: ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [data, setData] = useState<InteractionData>({ likes: 0, dislikes: 0, reviews: [] });
  const [hasVoted, setHasVoted] = useState(false);
  const [hearts, setHearts] = useState<{ id: number; left: number }[]>([]);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
    fetch(`${apiUrl}/api/movies/${movieId}/interactions`)
      .then(res => res.json())
      .then(initialData => {
        if (initialData && initialData.reviews) {
          setData(initialData);
        }
      })
      .catch(err => console.error("Failed to fetch initial interactions:", err));

    const newSocket = io(apiUrl);
    setSocket(newSocket);
    newSocket.emit('join_movie', movieId);

    newSocket.on('movie_voted', ({ likes, dislikes }) => {
      setData(prev => ({ ...prev, likes, dislikes }));
    });

    newSocket.on('new_review', (review: Review) => {
      setData(prev => ({ ...prev, reviews: [review, ...prev.reviews] }));
    });

    return () => {
      newSocket.emit('leave_movie', movieId);
      newSocket.disconnect();
    };
  }, [movieId]);

  const handleVote = (type: 'like' | 'dislike') => {
    if (!socket || hasVoted) return;
    
    if (type === 'like') {
      const id = Date.now();
      const left = Math.random() * 40 - 20;
      setHearts(prev => [...prev, { id, left }]);
      setTimeout(() => {
        setHearts(prev => prev.filter(h => h.id !== id));
      }, 2000);
    }

    socket.emit('vote_movie', { movieId, type });
    setHasVoted(true);
    setData(prev => ({
      ...prev,
      [type === 'like' ? 'likes' : 'dislikes']: prev[type === 'like' ? 'likes' : 'dislikes'] + 1
    }));
  };

  return (
    <InteractionContext.Provider value={{ socket, data, hasVoted, handleVote, hearts, movieId }}>
      {children}
    </InteractionContext.Provider>
  );
}

export function LikeDislikeButtons() {
  const ctx = useContext(InteractionContext);
  if (!ctx) return null;
  const { data, hasVoted, handleVote, hearts } = ctx;

  return (
    <div className="flex gap-4 relative">
      <div className="relative">
        <button 
          onClick={() => handleVote('like')}
          disabled={hasVoted}
          className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all relative z-10 ${
            hasVoted ? 'bg-white/10 text-white/50 cursor-not-allowed' : 'bg-white/10 hover:bg-white/20 text-white active:scale-95'
          }`}
        >
          <ThumbsUp className="w-5 h-5" />
          {data.likes}
        </button>
        
        {hearts.map(heart => (
          <div
            key={heart.id}
            className="absolute bottom-full left-1/2 text-2xl animate-float-up pointer-events-none z-0"
            style={{ transform: `translateX(calc(-50% + ${heart.left}px))` }}
          >
            💖
          </div>
        ))}
      </div>

      <button 
        onClick={() => handleVote('dislike')}
        disabled={hasVoted}
        className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all ${
          hasVoted ? 'bg-white/10 text-white/50 cursor-not-allowed' : 'bg-white/10 hover:bg-white/20 text-white active:scale-95'
        }`}
      >
        <ThumbsDown className="w-5 h-5" />
        {data.dislikes}
      </button>
    </div>
  );
}

export function ReviewSection() {
  const ctx = useContext(InteractionContext);
  const { user } = useAuth();
  if (!ctx) return null;
  const { socket, data, movieId } = ctx;

  const [rating, setRating] = useState(5);
  const [content, setContent] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!socket || !user || !content.trim()) return;

    const review: Review = {
      author: user.name,
      rating,
      content,
      isSpoiler: false,
      vibeTags: []
    };

    socket.emit('add_review', { movieId, review });
    setContent('');
    setRating(5);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="space-y-12">
      {/* Review Form */}
      <div className="glass p-6 rounded-2xl max-w-2xl mx-auto">
        <h4 className="text-xl font-semibold text-white mb-1">Leave a Review</h4>

        {!user ? (
          /* Guest prompt */
          <div className="mt-4 flex flex-col items-center gap-4 py-6 border border-white/10 rounded-xl bg-white/5">
            <p className="text-white/60 text-sm">Sign in to share your thoughts about this movie.</p>
            <Link
              href="/login"
              className="flex items-center gap-2 bg-primary text-white font-semibold px-6 py-2.5 rounded-full hover:bg-primary/90 transition-colors text-sm"
            >
              <LogIn className="w-4 h-4" />
              Log In to Review
            </Link>
          </div>
        ) : (
          /* Logged-in user form */
          <>
            <p className="text-white/50 text-sm mb-4">Posting as <span className="text-primary font-semibold">{user.name}</span></p>
            {submitted && (
              <div className="mb-4 bg-green-500/20 border border-green-500/40 text-green-300 text-sm px-4 py-2.5 rounded-xl">
                ✓ Your review has been posted!
              </div>
            )}
            <form onSubmit={submitReview} className="space-y-4">
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                {[5,4,3,2,1].map(num => <option key={num} value={num}>{num} ⭐ Stars</option>)}
              </select>
              <textarea
                placeholder="What did you think of the movie?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/50 min-h-[120px] resize-none"
                required
              />
              <button
                type="submit"
                className="w-full bg-primary text-white font-semibold py-3 rounded-lg hover:bg-primary/90 transition-colors active:scale-[0.98]"
              >
                Post Review
              </button>
            </form>
          </>
        )}
      </div>

      {/* Reviews List */}
      <div>
        <h4 className="text-xl font-semibold text-white mb-6">
          Community Reviews{data.reviews.length > 0 && <span className="ml-2 text-white/40 font-normal text-base">({data.reviews.length})</span>}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.reviews.map((rev, i) => (
            <ReviewCard 
              key={rev._id || i}
              author={rev.author}
              rating={rev.rating}
              content={rev.content}
              isSpoiler={rev.isSpoiler}
              vibeTags={rev.vibeTags}
            />
          ))}
          {data.reviews.length === 0 && (
            <p className="text-white/50 col-span-full text-center py-8">No reviews yet. Be the first to share your thoughts!</p>
          )}
        </div>
      </div>
    </div>
  );
}
