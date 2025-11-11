import { Link } from 'react-router-dom';
import { Music, Heart } from 'lucide-react';
import { useState } from 'react';

interface ProductCardProps {
  id: string;
  image: string;
  image2?: string;
  name: string;
  seller: string;
  price: number;
  audio?: string;
}

const ProductCard = ({ id, image, image2, name, seller, price, audio }: ProductCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFavorite(!isFavorite);
  };

  return (
    <Link
      to={`/product?id=${id}`}
      className="group block"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative mb-2">
        {/* Ready to Ship Label */}
        <div className="absolute top-0 left-0 z-10 bg-white text-black text-xs font-medium px-2 py-1">
          Ready to Ship
        </div>
        
        {/* Product Image Container */}
        <div className="aspect-square bg-gray-100 dark:bg-gray-800 overflow-hidden relative">
          {/* Primary Image */}
          <img
            src={image}
            alt={name}
            className={`w-full h-full object-cover transition-opacity duration-500 ${
              isHovered && image2 ? 'opacity-0 absolute inset-0' : 'opacity-100'
            }`}
          />
          {/* Secondary Image (shown on hover) */}
          {image2 && (
            <img
              src={image2}
              alt={`${name} - alternate view`}
              className={`w-full h-full object-cover transition-opacity duration-500 ${
                isHovered ? 'opacity-100' : 'opacity-0 absolute inset-0'
              }`}
            />
          )}
          
          {/* Heart Icon */}
          <button
            onClick={handleFavoriteClick}
            className="absolute top-2 right-2 z-20 bg-white/90 hover:bg-white rounded-full p-2 transition-all duration-200"
            aria-label="Add to favorites"
          >
            <Heart
              className={`h-4 w-4 transition-colors ${
                isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-700'
              }`}
            />
          </button>
          
          {/* Audio Badge */}
          {audio && (
            <div className="absolute bottom-2 right-2 bg-black/50 backdrop-blur-sm rounded-full p-2 z-10">
              <Music className="h-4 w-4 text-white" />
            </div>
          )}
        </div>
      </div>
      
      {/* Product Info */}
      <div className="text-left">
        <p className="text-sm font-medium text-black dark:text-white mb-1">
          {seller}
        </p>
        <p className="text-sm text-gray-700 dark:text-gray-300 mb-2 line-clamp-2">
          {name}
        </p>
        <p className="text-sm font-semibold text-black dark:text-white">
          ₦{price.toLocaleString()}
        </p>
      </div>
    </Link>
  );
};

export default ProductCard;
