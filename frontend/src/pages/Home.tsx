import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { products, categories } from '../data/mockData';
import { useState, useEffect } from 'react';

const Home = () => {
  const trending = products.slice(0, 4);
  const favorites = products.slice(2, 6);

  // Rotating words for the hero section
  const rotatingWords = ['Market', 'World', 'Experience', 'Community', 'Legacy'];
  const [currentWordIndex, setCurrentWordIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWordIndex((prev) => (prev + 1) % rotatingWords.length);
    }, 3000); // Change word every 3 seconds

    return () => clearInterval(interval);
  }, [rotatingWords.length]);

  return (
    <div className="min-h-screen bg-bglight dark:bg-bgdark">
      {/* Hero Section with Decentraland Video Background */}
      <section className="relative min-h-[600px] md:min-h-[700px] lg:min-h-[800px] flex items-center justify-center overflow-hidden">
        {/* Video Background - No dark overlay */}
        <video
          className="absolute inset-0 w-full h-full object-cover z-0"
          autoPlay
          loop
          playsInline
          muted
          poster="/hero-background-poster.webp"
          style={{
            objectFit: 'cover',
            width: '100%',
            height: '100%',
          }}
        >
          <source src="/hero-background.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>

        {/* Overlay Content - No background, transparent */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 text-center bg-transparent">
          <h1 className="font-body text-5xl md:text-7xl lg:text-8xl text-white mb-4 drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)] bg-transparent normal-case">
            Create your own{' '}
            <span className="relative inline-block min-w-[200px] md:min-w-[300px] lg:min-w-[400px] text-left overflow-hidden h-[1.2em]">
              <span
                key={currentWordIndex}
                className="inline-block text-[#FF6B35] drop-shadow-[0_0_20px_rgba(255,107,53,0.5)] bg-transparent animate-slide-up normal-case"
              >
                {rotatingWords[currentWordIndex]}
              </span>
            </span>
            <br />
            in Àfè
          </h1>
          <p className="font-display text-lg md:text-xl text-white/90 mb-8 max-w-2xl mx-auto drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] bg-transparent">
            Start building immersive scenes and interactive experiences in Àfè. Every creation tells a story.
          </p>
          <Link
            to="/category"
            className="inline-flex items-center gap-2 bg-[#FF6B35] hover:bg-[#FF8C42] text-white px-8 py-4 rounded-lg font-display font-semibold transition-all transform hover:scale-105 shadow-[0_4px_20px_rgba(255,107,53,0.4)] text-lg"
          >
            Explore Categories
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex items-center gap-2 mb-8">
          <Star className="h-6 w-6 text-primary fill-primary" />
          <h2 className="font-body text-4xl text-black dark:text-white">
            TRENDING NOW
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trending.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </section>

      <section className="bg-gray-100 dark:bg-gray-900 py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-body text-4xl text-black dark:text-white mb-8 text-center">
            SHOP BY CATEGORY
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/category/${category.id}`}
                className="bg-white dark:bg-gray-800 p-6 rounded-lg text-center hover:shadow-lg transition-all hover:-translate-y-1 group"
              >
                <div className="text-5xl mb-3 group-hover:scale-110 transition-transform">
                  {category.icon}
                </div>
                <h3 className="font-display font-semibold text-black dark:text-white">
                  {category.name}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex items-center gap-2 mb-8">
          <span className="text-3xl">🔥</span>
          <h2 className="font-body text-4xl text-black dark:text-white">
            MARKET FAVORITES
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {favorites.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </section>

      <section className="bg-secondary/10 dark:bg-secondary/5 py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-body text-4xl text-black dark:text-white mb-4">
            JOIN THE MARKETPLACE
          </h2>
          <p className="font-display text-lg text-gray-700 dark:text-gray-300 mb-8">
            Are you an artisan? Showcase your crafts and reach customers across Nigeria.
          </p>
          <button className="bg-secondary hover:bg-secondary/90 text-white px-8 py-3 rounded-lg font-display font-semibold transition-colors">
            Become a Seller
          </button>
        </div>
      </section>
    </div>
  );
};

export default Home;
