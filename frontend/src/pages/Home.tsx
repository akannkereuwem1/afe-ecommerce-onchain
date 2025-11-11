import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { products, categories } from '../data/mockData';
import { useState, useEffect } from 'react';

const Home = () => {
  // Get trending products - mix of regular products and Ekong Nke
  const ekongNkeProducts = products.filter(p => p.category === 'Ekong Nke');
  const regularProducts = products.filter(p => p.category !== 'Ekong Nke');
  
  // Select 2 Ekong Nke and 2 regular products for trending
  const trending = [
    ...regularProducts.slice(0, 2),
    ...ekongNkeProducts.slice(0, 2)
  ];
  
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
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-4 drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)] bg-transparent">
            Create your own
            <br />
            <span className="relative inline-block overflow-hidden h-[1.2em]">
              <span
                key={currentWordIndex}
                className="inline-block text-[#FF6B35] drop-shadow-[0_0_20px_rgba(255,107,53,0.5)] bg-transparent animate-slide-up"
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
            Trending Now
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trending.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </section>

      <section className="bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-bgdark py-20 px-4 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute inset-0 opacity-5 dark:opacity-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary rounded-full blur-3xl"></div>
        </div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-12">
            <h2 className="font-body text-5xl md:text-6xl text-black dark:text-white mb-4">
              Shop by Category
            </h2>
            <p className="font-display text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Discover handcrafted treasures across our curated collections
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {categories.map((category, index) => {
              // Get a sample product image for this category
              const categoryProduct = products.find(p => 
                p.category.toLowerCase() === category.name.toLowerCase()
              );
              const categoryImage = categoryProduct?.image || 'https://images.pexels.com/photos/1457847/pexels-photo-1457847.jpeg?auto=compress&cs=tinysrgb&w=800';
              
              // Category-specific gradient colors
              const gradients = {
                'Jewellery': 'from-purple-600/80 via-pink-600/80 to-rose-600/80',
                'Crochet': 'from-orange-500/80 via-amber-500/80 to-yellow-500/80',
                'Raffia': 'from-green-600/80 via-emerald-600/80 to-teal-600/80',
                'Woodwork': 'from-amber-700/80 via-orange-700/80 to-red-700/80',
                'Fabric': 'from-blue-600/80 via-indigo-600/80 to-purple-600/80',
                'Ready-made': 'from-cyan-500/80 via-blue-500/80 to-indigo-500/80',
                'Ekong Nke': 'from-violet-600/80 via-purple-600/80 to-fuchsia-600/80',
              };
              
              const gradient = gradients[category.name as keyof typeof gradients] || 'from-primary/80 via-primary/80 to-primary/80';
              
              return (
                <Link
                  key={category.id}
                  to={`/category/${category.id}`}
                  className="group relative h-64 md:h-80 rounded-2xl overflow-hidden cursor-pointer transform transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl"
                  style={{
                    animationDelay: `${index * 100}ms`,
                  }}
                >
                  {/* Background Image */}
                  <div className="absolute inset-0">
                    <img
                      src={categoryImage}
                      alt={category.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    {/* Gradient Overlay */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${gradient} dark:opacity-90 transition-opacity duration-500 group-hover:opacity-95`}></div>
                  </div>
                  
                  {/* Glassmorphism Content */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 backdrop-blur-sm">
                    <div className="text-7xl md:text-8xl mb-4 transform transition-all duration-500 group-hover:scale-125 group-hover:rotate-12 filter drop-shadow-2xl">
                      {category.icon}
                    </div>
                    
                    {/* Glass card effect */}
                    <div className="bg-white/20 dark:bg-black/30 backdrop-blur-md rounded-xl px-6 py-3 border border-white/30 dark:border-white/10 transform transition-all duration-500 group-hover:bg-white/30 dark:group-hover:bg-black/40 group-hover:scale-105">
                      <h3 className="font-display font-bold text-2xl md:text-3xl text-white drop-shadow-lg text-center">
                        {category.name}
                      </h3>
                    </div>
                    
                    {/* Hover reveal arrow */}
                    <div className="absolute bottom-6 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0">
                      <ArrowRight className="h-6 w-6 text-white drop-shadow-lg animate-pulse" />
                    </div>
                  </div>
                  
                  {/* Shine effect on hover */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex items-center gap-2 mb-8">
          <span className="text-3xl">🔥</span>
          <h2 className="font-body text-4xl text-black dark:text-white">
            Market Favorites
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
