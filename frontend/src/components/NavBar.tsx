import { Link } from 'react-router-dom';
import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import SearchBar from './SearchBar';
import lightModeLogo from "../assets/Afe Brand Assets/MainLogo.png"
import darkModeLogo from "../assets/Afe Brand Assets/MainLogoDark.png"

const NavBar = () => {
  const { dark, setDark } = useDarkMode();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className='w-full py-4 px-4 md:px-6 bg-bglight dark:bg-bgdark text-black dark:text-white shadow-sm'>
      <div className="max-w-7xl mx-auto flex flex-row items-center justify-between font-display">
        <Link to="/" className="shrink-0 flex items-center ml-4">
          <img src={dark? darkModeLogo: lightModeLogo} alt="" />
        </Link>

        <div className="hidden lg:flex items-center gap-6">
          <SearchBar />
          <Link
            to="/shop"
            className='px-4 py-2 hover:text-gray-600 dark:hover:text-gray-300 transition-colors'
          >
            Discover Shops
          </Link>
          <Link
            to="/category"
            className='px-4 py-2 hover:text-gray-600 dark:hover:text-gray-300 transition-colors'
          >
            Categories
          </Link>
          <button
            className='px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors'
            onClick={() => setDark(!dark)}
          >
            {dark ? "☀️ Light" : "🌙 Dark"}
          </button>
        </div>

        <button
          className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {isMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {isMenuOpen && (
        <div className="lg:hidden mt-4 pb-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex flex-col gap-4 pt-4">
            <SearchBar />
            <Link
              to="/shop"
              className='px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors'
              onClick={() => setIsMenuOpen(false)}
            >
              Discover Shops
            </Link>
            <Link
              to="/category"
              className='px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors'
              onClick={() => setIsMenuOpen(false)}
            >
              Categories
            </Link>
            <button
              className='px-4 py-2 bg-gray-200 dark:bg-gray-900 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-left'
              onClick={() => setDark(!dark)}
            >
              {dark ? "☀️ Light Mode" : "🌙 Dark Mode"}
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default NavBar;
