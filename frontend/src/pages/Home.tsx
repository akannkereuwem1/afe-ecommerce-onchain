import { Link } from 'react-router-dom';
import { ArrowRight, Star, ChevronDown } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { products, categories, testimonials, faqs } from '../data/mockData';
import { useState, useEffect, useRef } from 'react';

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

  // FAQ accordion state
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [faqsToShow, setFaqsToShow] = useState(5); // Show 5 initially, then 2 more when "SEE MORE" is clicked

  // Testimonials carousel state with infinite scroll
  const [currentTestimonialIndex, setCurrentTestimonialIndex] = useState(0);
  const [cardPositions, setCardPositions] = useState<number[]>([]);
  const [isJumping, setIsJumping] = useState(false);
  const testimonialRef = useRef<HTMLDivElement>(null);
  const testimonialContainerRef = useRef<HTMLDivElement>(null);

  // Create extended testimonials array for infinite scroll (duplicate start and end)
  const extendedTestimonials = [
    ...testimonials.slice(-2), // Last 2 at start
    ...testimonials, // Original array
    ...testimonials.slice(0, 2), // First 2 at end
  ];

  // Base sizes for each testimonial card
  const baseSizes = [
    { width: 384, height: 280 }, // Standard (w-96)
    { width: 420, height: 320 }, // Wider
    { width: 384, height: 300 }, // Taller
    { width: 380, height: 280 }, // Slightly wider
    { width: 384, height: 290 }, // Standard
  ];

  // Update card positions, sizes, and pagination on scroll
  useEffect(() => {
    const container = testimonialContainerRef.current;
    const scrollContainer = testimonialRef.current;
    if (!container || !scrollContainer) return;

    let rafId: number;
    let lastScrollLeft = container.scrollLeft;

    const updatePositions = () => {
      if (isJumping) return;

      const scrollLeft = container.scrollLeft;
      const containerRect = container.getBoundingClientRect();
      const containerCenter = containerRect.left + containerRect.width / 2;
      const children = Array.from(container.children) as HTMLElement[];
      
      // Calculate positions for all cards
      const positions = children.map((child) => {
        const rect = child.getBoundingClientRect();
        const cardCenter = rect.left + rect.width / 2;
        return Math.abs(cardCenter - containerCenter);
      });
      
      setCardPositions(positions);
      
      // Find the card closest to center (considering only real testimonials, not duplicates)
      const realStartIndex = 2; // Skip first 2 duplicates
      const realEndIndex = testimonials.length + 2;
      let closestIndex = 0;
      let minDistance = Infinity;
      
      for (let i = realStartIndex; i < realEndIndex; i++) {
        if (positions[i] < minDistance) {
          minDistance = positions[i];
          closestIndex = i - realStartIndex; // Map to original testimonials index
        }
      }
      
      setCurrentTestimonialIndex(closestIndex);

      // Handle infinite scroll jump
      const cardWidth = children[realStartIndex]?.offsetWidth || 400;
      const gap = 24; // gap-6 = 24px
      const realContentStart = cardWidth * 2 + gap * 2; // Start of real content
      const realContentEnd = realContentStart + (cardWidth + gap) * testimonials.length;

      // Jump to end when scrolling past start duplicates
      if (scrollLeft < realContentStart - cardWidth && lastScrollLeft > scrollLeft) {
        setIsJumping(true);
        container.scrollTo({
          left: realContentEnd - cardWidth,
          behavior: 'auto',
        });
        setTimeout(() => setIsJumping(false), 50);
      }
      // Jump to start when scrolling past end duplicates
      else if (scrollLeft > realContentEnd - cardWidth && lastScrollLeft < scrollLeft) {
        setIsJumping(true);
        container.scrollTo({
          left: realContentStart,
          behavior: 'auto',
        });
        setTimeout(() => setIsJumping(false), 50);
      }

      lastScrollLeft = scrollLeft;
    };

    const handleScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updatePositions);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    updatePositions(); // Initial calculation

    // Also update on resize
    window.addEventListener('resize', updatePositions);

    return () => {
      container.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updatePositions);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [testimonials.length, isJumping]);

  // Initialize scroll position to start of real content (skip duplicates)
  useEffect(() => {
    const container = testimonialContainerRef.current;
    if (!container) return;

    // Wait for DOM to be ready, then scroll to start of real content
    const timer = setTimeout(() => {
      const children = Array.from(container.children) as HTMLElement[];
      if (children.length > 0) {
        const cardWidth = children[2]?.offsetWidth || 400;
        const gap = 24;
        const realContentStart = cardWidth * 2 + gap * 2;
        container.scrollLeft = realContentStart;
      }
    }, 100);

    return () => clearTimeout(timer);
  }, []);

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
          <h2 className="font-display text-4xl font-bold text-black dark:text-white">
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
            <h2 className="font-display text-5xl md:text-6xl font-bold text-black dark:text-white mb-4">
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
        <div className="mb-8">
          <h2 className="font-display text-4xl font-bold text-black dark:text-white">
            Market Favorites
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {favorites.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </section>

      {/* Testimonials Section - Decentraland Style */}
      <section className="bg-gray-900 dark:bg-gray-950 py-20 px-4 relative overflow-hidden">
        {/* Stripe Pattern Background */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.05) 10px, rgba(255,255,255,0.05) 20px)',
        }}></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          {/* Title with orange accent */}
          <div className="mb-12 text-center">
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
              <span className="text-[#FF6B35]">What</span>{' '}
              <span className="text-white">Àfè creators say</span>
            </h2>
          </div>

          {/* Scrollable Testimonial Cards with Infinite Scroll and Dynamic Sizes */}
          <div className="overflow-x-auto pb-4 scrollbar-hide" ref={testimonialRef}>
            <div 
              ref={testimonialContainerRef}
              className="flex gap-6 pb-4 px-4" 
              style={{ scrollSnapType: 'x mandatory' }}
            >
              {extendedTestimonials.map((testimonial, index) => {
                // Calculate distance from center (0 = center, higher = further)
                const distanceFromCenter = cardPositions[index] || 1000;
                const maxDistance = 600; // Maximum distance to consider
                const normalizedDistance = Math.min(distanceFromCenter / maxDistance, 1);
                
                // Scale from 0.85 to 1.0 based on distance
                const scale = 1 - (normalizedDistance * 0.15);
                // Opacity from 0.6 to 1.0 based on distance
                const opacity = 1 - (normalizedDistance * 0.4);
                
                // Get base size for this testimonial (map to original index)
                const originalIndex = index >= 2 ? (index - 2) % testimonials.length : (testimonials.length - 2 + index) % testimonials.length;
                const baseSize = baseSizes[originalIndex % baseSizes.length];
                
                // Apply dynamic scaling
                const dynamicWidth = baseSize.width * scale;
                const dynamicHeight = baseSize.height * scale;
                
                return (
                  <div
                    key={`${testimonial.id}-${index}`}
                    className="flex-shrink-0 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl flex flex-col"
                    style={{ 
                      scrollSnapAlign: 'start',
                      width: `${dynamicWidth}px`,
                      minHeight: `${dynamicHeight}px`,
                      opacity: Math.max(0.6, opacity),
                      transform: `scale(${Math.max(0.85, scale)})`,
                      transformOrigin: 'center',
                      transition: 'opacity 0.2s ease-out, transform 0.2s ease-out',
                    }}
                  >
                    <p className="font-display text-gray-700 dark:text-gray-300 mb-6 text-lg leading-relaxed flex-grow">
                      "{testimonial.quote}"
                    </p>
                    <div className="flex items-center gap-4 mt-auto">
                      <img
                        src={testimonial.avatar}
                        alt={testimonial.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-display font-semibold text-black dark:text-white">
                          {testimonial.name}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pagination Dots - Flowing color and size */}
          <div className="flex justify-center gap-2 mt-8">
            {testimonials.map((_, index) => {
              // Calculate distance from active index (with wrapping)
              const distance = Math.min(
                Math.abs(currentTestimonialIndex - index),
                Math.abs(currentTestimonialIndex - index + testimonials.length),
                Math.abs(currentTestimonialIndex - index - testimonials.length)
              );
              
              // Smooth interpolation for width (active = 32px, others fade)
              const maxWidth = 32;
              const minWidth = 8;
              const width = distance === 0 
                ? maxWidth 
                : Math.max(minWidth, maxWidth - (distance * 8));
              
              // Smooth interpolation for opacity (active = 1.0, others fade)
              const maxOpacity = 1.0;
              const minOpacity = 0.3;
              const opacity = distance === 0 
                ? maxOpacity 
                : Math.max(minOpacity, maxOpacity - (distance * 0.25));
              
              // Color interpolation (orange for active, gray for others)
              const isActive = distance === 0;
              const color = isActive 
                ? '#FF6B35' 
                : `rgba(107, 114, 128, ${opacity})`;
              
              return (
                <button
                  key={index}
                  onClick={() => {
                    const container = testimonialContainerRef.current;
                    if (container) {
                      const children = Array.from(container.children) as HTMLElement[];
                      const realStartIndex = 2; // Skip duplicates
                      const targetIndex = realStartIndex + index;
                      let scrollPosition = 0;
                      const gap = 24;
                      
                      for (let i = realStartIndex; i < targetIndex; i++) {
                        scrollPosition += children[i]?.offsetWidth || 400;
                        if (i > realStartIndex) scrollPosition += gap;
                      }
                      
                      container.scrollTo({
                        left: scrollPosition,
                        behavior: 'smooth',
                      });
                    }
                    setCurrentTestimonialIndex(index);
                  }}
                  className="rounded-full transition-all duration-300 ease-out"
                  style={{
                    width: `${width}px`,
                    height: '8px',
                    backgroundColor: color,
                  }}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ Section - Decentraland Style */}
      <section id="faq" className="bg-gray-900 dark:bg-gray-950 py-20 px-4 relative overflow-hidden">
        <div className="max-w-4xl mx-auto relative px-8 md:px-12">
          {/* Decorative Corner Elements - Shorter and further away */}
          <div className="absolute -top-8 -left-8 w-8 h-8 border-l-2 border-t-2 border-white/20"></div>
          <div className="absolute -top-8 -right-8 w-8 h-8 border-r-2 border-t-2 border-white/20"></div>
          <div className="absolute -bottom-8 -left-8 w-8 h-8 border-l-2 border-b-2 border-white/20"></div>
          <div className="absolute -bottom-8 -right-8 w-8 h-8 border-r-2 border-b-2 border-white/20"></div>

          {/* Title */}
          <div className="text-center mb-12">
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
              Frequently Asked Questions
            </h2>
          </div>

          {/* FAQ Accordion Items */}
          <div className="space-y-3 mb-8">
            {faqs.slice(0, faqsToShow).map((faq) => (
              <div
                key={faq.id}
                className={`rounded-lg transition-all duration-300 ${
                  openFaq === faq.id
                    ? 'bg-gradient-to-r from-purple-600/80 via-purple-500/80 to-purple-600/80'
                    : 'bg-gray-800 hover:bg-gray-700'
                }`}
              >
                <button
                  onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left group"
                >
                  <span className="font-display font-semibold text-white text-lg pr-4">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 text-white transition-transform duration-300 flex-shrink-0 ${
                      openFaq === faq.id ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === faq.id && (
                  <div className="px-6 pb-5">
                    <p className="font-display text-white/90 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* SEE MORE / SEE LESS Buttons */}
          <div className="text-center">
            {faqsToShow < faqs.length && (
              <button
                onClick={() => setFaqsToShow(Math.min(faqsToShow + 2, faqs.length))}
                className="px-8 py-3 border-2 border-white/30 text-white rounded-lg font-display font-semibold hover:bg-white/10 transition-colors"
              >
                SEE MORE
              </button>
            )}
            {faqsToShow > 5 && (
              <button
                onClick={() => setFaqsToShow(5)}
                className="px-8 py-3 border-2 border-white/30 text-white rounded-lg font-display font-semibold hover:bg-white/10 transition-colors ml-4"
              >
                SEE LESS
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="bg-secondary/10 dark:bg-secondary/5 py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-display text-4xl font-bold text-black dark:text-white mb-4">
            Join the Marketplace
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
