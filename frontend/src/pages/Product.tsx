import { useSearchParams, Link } from 'react-router-dom';
import { Tag, ShoppingCart, Heart } from 'lucide-react';
import { products, comments } from '../data/mockData';

const Product = () => {
  const [searchParams] = useSearchParams();
  const productId = searchParams.get('id');

  const product = products.find(p => p.id === productId) || products[0];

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
          <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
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
