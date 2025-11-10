import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-bglight dark:bg-bgdark flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="font-body text-9xl text-primary mb-4">404</h1>
        <h2 className="font-body text-4xl text-black dark:text-white mb-4">
          PAGE NOT FOUND
        </h2>
        <p className="font-display text-lg text-gray-600 dark:text-gray-400 mb-8">
          The page you're looking for doesn't exist in our market.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-display font-semibold transition-colors"
        >
          <Home className="h-5 w-5" />
          Back to Market
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
