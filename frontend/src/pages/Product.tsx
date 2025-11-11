import { useSearchParams, Link } from 'react-router-dom';
import { Tag, ShoppingCart, Heart, Music, Play, Pause } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { products, comments } from '../data/mockData';

const Product = () => {
  const [searchParams] = useSearchParams();
  const productId = searchParams.get('id');
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const product = products.find(p => p.id === productId) || products[0];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('loadedmetadata', updateProgress);

    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('loadedmetadata', updateProgress);
    };
  }, [product.audio]);

  const toggleAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="min-h-screen bg-bglight dark:bg-bgdark py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <Link
          to="/"
          className="font-display text-primary hover:underline mb-6 inline-block"
        >
          ← Back to Market
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <div className="space-y-4">
            <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.audio && (
              <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Music className="h-5 w-5 text-primary" />
                  <h3 className="font-display font-semibold text-lg text-black dark:text-white">
                    Audio Recording
                  </h3>
                </div>
                <audio
                  ref={audioRef}
                  src={product.audio}
                  onEnded={() => setIsPlaying(false)}
                  className="hidden"
                />
                <div className="flex items-center gap-4">
                  <button
                    onClick={toggleAudio}
                    className="flex items-center justify-center w-12 h-12 rounded-full bg-primary hover:bg-primary/90 text-white transition-colors"
                  >
                    {isPlaying ? (
                      <Pause className="h-5 w-5" />
                    ) : (
                      <Play className="h-5 w-5 ml-1" />
                    )}
                  </button>
                  <div className="flex-1">
                    <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{
                          width: `${progress}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div>
            <h1 className="font-body text-5xl text-black dark:text-white mb-4">
              {product.name.toUpperCase()}
            </h1>

            <Link
              to={`/shop?seller=${product.seller}`}
              className="font-display text-lg text-primary hover:underline mb-4 inline-block"
            >
              by {product.seller}
            </Link>

            <div className="flex items-center gap-2 mb-6">
              <span className="px-4 py-2 bg-primary/10 text-primary rounded-full font-display">
                {product.category}
              </span>
            </div>

            <p className="font-display text-3xl font-bold text-black dark:text-white mb-6">
              ₦{product.price.toLocaleString()}
            </p>

            <p className="font-display text-gray-700 dark:text-gray-300 mb-8 leading-relaxed">
              {product.description}
            </p>

            <div className="flex flex-wrap gap-2 mb-8">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="flex items-center gap-1 px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm font-display"
                >
                  <Tag className="h-3 w-3" />
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex gap-4">
              <button className="flex-1 flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-lg font-display font-semibold transition-colors">
                <ShoppingCart className="h-5 w-5" />
                Add to Cart
              </button>
              <button className="px-6 py-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <Heart className="h-5 w-5 text-black dark:text-white" />
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-8">
          <h2 className="font-body text-3xl text-black dark:text-white mb-6">
            CUSTOMER REVIEWS
          </h2>
          <div className="space-y-6">
            {comments.map((comment) => (
              <div
                key={comment.id}
                className="border-b border-gray-200 dark:border-gray-700 pb-6 last:border-0"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="font-display font-semibold text-black dark:text-white">
                    {comment.author}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {comment.date}
                  </p>
                </div>
                <p className="font-display text-gray-700 dark:text-gray-300">
                  {comment.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Product;
