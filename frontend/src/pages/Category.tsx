import { Link, useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { products, categories } from '../data/mockData';
import { ArrowRight } from 'lucide-react';

const Category = () => {
  const { id } = useParams();

  const filteredProducts = id
    ? products.filter(p => {
        const category = categories.find(c => c.id === id);
        return category && p.category.toLowerCase() === category.name.toLowerCase();
      })
    : products;

  const currentCategory = id
    ? categories.find(c => c.id === id)
    : null;

  // Category-specific gradient colors
  const categoryGradients = {
    'Jewellery': 'from-purple-500 via-pink-500 to-rose-500',
    'Crochet': 'from-orange-400 via-amber-400 to-yellow-400',
    'Raffia': 'from-green-500 via-emerald-500 to-teal-500',
    'Woodwork': 'from-amber-600 via-orange-600 to-red-600',
    'Fabric': 'from-blue-500 via-indigo-500 to-purple-500',
    'Ready-made': 'from-cyan-400 via-blue-400 to-indigo-400',
    'Ekong Nke': 'from-violet-500 via-purple-500 to-fuchsia-500',
  };

  return (
    <div className="min-h-screen bg-bglight dark:bg-bgdark py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {!id ? (
          <>
            <div className="mb-12">
              <h1 className="font-body text-5xl text-black dark:text-white mb-4">
                All Categories
              </h1>
              <p className="font-display text-gray-600 dark:text-gray-400">
                Explore our curated collection of traditional crafts
              </p>
            </div>

            {/* Innovative Category Display - Horizontal Gradient Bars */}
            <div className="space-y-3 mb-16">
              {categories.map((category) => {
                const gradient = categoryGradients[category.name as keyof typeof categoryGradients] || 'from-primary via-primary to-primary';
                
                return (
                  <Link
                    key={category.id}
                    to={`/category/${category.id}`}
                    className="group relative block overflow-hidden rounded-xl transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl"
                  >
                    {/* Gradient Background Bar */}
                    <div className={`bg-gradient-to-r ${gradient} p-6 md:p-8 flex items-center justify-between`}>
                      {/* Left side - Icon and Name */}
                      <div className="flex items-center gap-4 md:gap-6">
                        <div className="text-5xl md:text-6xl transform transition-transform duration-500 group-hover:scale-125 group-hover:rotate-12 filter drop-shadow-lg">
                          {category.icon}
                        </div>
                        <div>
                          <h3 className="font-display font-bold text-2xl md:text-3xl text-white drop-shadow-lg">
                            {category.name}
                          </h3>
                          <p className="font-display text-white/80 text-sm md:text-base mt-1">
                            Explore {category.name.toLowerCase()} collection
                          </p>
                        </div>
                      </div>
                      
                      {/* Right side - Arrow */}
                      <div className="opacity-0 group-hover:opacity-100 transform translate-x-[-20px] group-hover:translate-x-0 transition-all duration-500">
                        <ArrowRight className="h-8 w-8 text-white drop-shadow-lg" />
                      </div>
                    </div>
                    
                    {/* Shine effect on hover */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent transform -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        ) : (
          <div className="mb-8">
            <Link
              to="/category"
              className="font-display text-primary hover:underline mb-4 inline-block"
            >
              ← Back to Categories
            </Link>
            <div className="flex items-center gap-3 mb-2">
              {currentCategory && (
                <span className="text-5xl">{currentCategory.icon}</span>
              )}
              <h1 className="font-body text-4xl text-black dark:text-white">
                {currentCategory?.name || 'Category'}
              </h1>
            </div>
            <p className="font-display text-gray-600 dark:text-gray-400">
              {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} available
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Category;
