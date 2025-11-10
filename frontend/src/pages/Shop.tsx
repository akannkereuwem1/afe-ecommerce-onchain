import { useSearchParams } from 'react-router-dom';
import { MapPin, Mail } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { products } from '../data/mockData';

const Shop = () => {
  const [searchParams] = useSearchParams();
  const seller = searchParams.get('seller') || 'Ada Crafts';

  const shopProducts = products.filter(p => p.seller === seller);

  return (
    <div className="min-h-screen bg-bglight dark:bg-bgdark">
      <div className="bg-linear-to-br from-primary/20 to-secondary/20 dark:from-primary/10 dark:to-secondary/10 py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center text-white text-4xl font-body">
              {seller.charAt(0)}
            </div>
            <div className="flex-1">
              <h1 className="font-body text-5xl text-black dark:text-white mb-3">
                {seller.toUpperCase()}
              </h1>
              <div className="flex flex-wrap gap-4 text-gray-700 dark:text-gray-300 font-display">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <span>Uyo, Akwa Ibom</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  <span>{seller.toLowerCase().replace(' ', '')}@afemarket.com</span>
                </div>
              </div>
            </div>
            <button className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-lg font-display font-semibold transition-colors">
              Contact Seller
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h2 className="font-body text-4xl text-black dark:text-white mb-2">
            SHOP ITEMS
          </h2>
          <p className="font-display text-gray-600 dark:text-gray-400">
            {shopProducts.length} product{shopProducts.length !== 1 ? 's' : ''} available
          </p>
        </div>

        {shopProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {shopProducts.map((product) => (
              <ProductCard key={product.id} {...product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="font-display text-xl text-gray-600 dark:text-gray-400">
              This shop doesn't have any products yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Shop;
