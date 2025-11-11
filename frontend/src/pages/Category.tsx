import { Link, useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { products, categories } from '../data/mockData';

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

  return (
    <div className="min-h-screen bg-bglight dark:bg-bgdark py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {!id ? (
          <>
            <div className="mb-12">
              <h1 className="font-body text-5xl text-black dark:text-white mb-4">
                ALL CATEGORIES
              </h1>
              <p className="font-display text-gray-600 dark:text-gray-400">
                Explore our curated collection of traditional crafts
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-16">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to={`/category/${category.id}`}
                  className="bg-white dark:bg-gray-800 p-8 rounded-lg text-center hover:shadow-xl transition-all hover:-translate-y-2 group"
                >
                  <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">
                    {category.icon}
                  </div>
                  <h3 className="font-display font-semibold text-lg text-black dark:text-white">
                    {category.name}
                  </h3>
                </Link>
              ))}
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
                {currentCategory?.name.toUpperCase() || 'CATEGORY'}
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
