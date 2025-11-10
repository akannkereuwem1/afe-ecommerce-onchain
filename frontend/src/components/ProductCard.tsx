import { Link } from 'react-router-dom';

interface ProductCardProps {
  id: string;
  image: string;
  name: string;
  seller: string;
  category: string;
  price: number;
}

const ProductCard = ({ id, image, name, seller, category, price }: ProductCardProps) => {
  return (
    <Link
      to={`/product?id=${id}`}
      className="group bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
    >
      <div className="aspect-square bg-gray-200 dark:bg-gray-700 overflow-hidden">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <div className="p-4">
        <h3 className="font-display font-semibold text-lg text-black dark:text-white mb-1 truncate">
          {name}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
          by {seller}
        </p>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full">
            {category}
          </span>
          <span className="font-semibold text-black dark:text-white">
            ₦{price.toLocaleString()}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
