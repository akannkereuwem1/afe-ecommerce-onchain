import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { products, categories } from '../data/mockData';

const Home = () => {
  const trending = products.slice(0, 4);
  const favorites = products.slice(2, 6);

  return (
    <div className="min-h-screen bg-bglight dark:bg-bgdark">
      <section className="relative bg-linear-to-br from-primary/20 to-secondary/20 dark:from-primary/10 dark:to-secondary/10 py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="font-body text-5xl md:text-7xl text-black dark:text-white mb-4">
            WELCOME TO THE MARKET
          </h1>
          <p className="font-display text-lg md:text-xl text-gray-700 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
            Discover authentic Ibibio crafts and support local artisans. Every purchase tells a story.
          </p>
          <Link
            to="/category"
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-display font-semibold transition-colors"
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
