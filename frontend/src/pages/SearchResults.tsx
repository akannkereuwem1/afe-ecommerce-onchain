import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { products } from '../data/mockData';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  return (
    <div className="min-h-screen bg-bglight dark:bg-bgdark py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="font-body text-4xl text-black dark:text-white mb-2">
            SEARCH RESULTS
          </h1>
          <p className="font-display text-gray-600 dark:text-gray-400">
            {query ? `Showing results for "${query}"` : 'Browse all products'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>

        {products.length === 0 && (
          <div className="text-center py-16">
            <p className="font-display text-xl text-gray-600 dark:text-gray-400">
              No products found. Try a different search.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResults;
