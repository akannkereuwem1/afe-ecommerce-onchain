import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useDarkMode } from '../context/DarkModeContext';
import { useWallet } from '../context/WalletContext';
import { Moon, Sun, ChevronDown, Store, Gift, Home, Wallet, LogOut } from 'lucide-react';
import { DynamicWidget } from '@dynamic-labs/sdk-react-core';
import SearchBar from './SearchBar';
import { categories } from '../data/mockData';
import lightModeLogo from "../assets/Afe Brand Assets/MainLogo.png"
import darkModeLogo from "../assets/Afe Brand Assets/MainLogoDark.png"

const NavBar = () => {
  const { dark, setDark } = useDarkMode();
  const { isConnected, address, connectWallet, disconnectWallet, isConnecting } = useWallet();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [isWalletMenuOpen, setIsWalletMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close wallet menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (isWalletMenuOpen && !target.closest('.wallet-menu-container')) {
        setIsWalletMenuOpen(false);
      }
    };

    if (isWalletMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isWalletMenuOpen]);

  return (
    <>
      {/* Main Navigation Bar */}
      <nav className='w-full py-3 px-4 md:px-6 bg-bglight dark:bg-bgdark text-black dark:text-white sticky top-0 z-50'>
        <div className="max-w-7xl mx-auto flex flex-row items-center justify-between gap-4 font-display">
          {/* Logo - Smaller size */}
          <Link to="/" className="shrink-0 flex items-center">
            <img 
              src={dark ? darkModeLogo : lightModeLogo} 
              alt="Àfè" 
              className="h-8 md:h-10 object-contain"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center flex-1 gap-4 mx-4">
            {/* Categories Dropdown */}
            <div className="relative shrink-0">
              <button
                onMouseEnter={() => setIsCategoriesOpen(true)}
                onMouseLeave={() => setIsCategoriesOpen(false)}
                className="flex items-center gap-1 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors font-medium whitespace-nowrap"
              >
                Categories
                <ChevronDown className="h-4 w-4" />
              </button>
              {isCategoriesOpen && (
                <div
                  onMouseEnter={() => setIsCategoriesOpen(true)}
                  onMouseLeave={() => setIsCategoriesOpen(false)}
                  className="absolute top-full left-0 mt-1 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-2 z-50"
                >
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      to={`/category/${category.id}`}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      onClick={() => setIsCategoriesOpen(false)}
                    >
                      <span className="text-2xl">{category.icon}</span>
                      <span className="font-display text-sm">{category.name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Search Bar - Longer, takes up more space */}
            <div className="flex-1 min-w-0 max-w-3xl">
              <SearchBar />
            </div>
          </div>

          {/* Right side actions */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {isConnected && address ? (
              <div className="relative wallet-menu-container">
                <button
                  onClick={() => setIsWalletMenuOpen(!isWalletMenuOpen)}
                  className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-sm font-medium"
                  aria-label="Wallet menu"
                >
                  <Wallet className="h-4 w-4" />
                  <span className="hidden xl:inline">
                    {address.slice(0, 6)}...{address.slice(-4)}
                  </span>
                  <ChevronDown className="h-4 w-4" />
                </button>
                {isWalletMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-2 z-50">
                    <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Connected Wallet</p>
                      <p className="text-sm font-mono text-black dark:text-white break-all">{address}</p>
                    </div>
                    <div className="px-2 py-1">
                      <DynamicWidget />
                    </div>
                    <button
                      onClick={() => {
                        disconnectWallet();
                        setIsWalletMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm text-red-600 dark:text-red-400"
                    >
                      <LogOut className="h-4 w-4" />
                      Disconnect
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={connectWallet}
                disabled={isConnecting}
                className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Sign in"
              >
                {isConnecting ? 'Connecting...' : 'Sign in'}
              </button>
            )}
            <button
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              onClick={() => setDark(!dark)}
              aria-label="Toggle dark mode"
            >
              {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          </div>

          {/* Mobile menu button */}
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

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="lg:hidden mt-4 pb-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex flex-col gap-2 pt-4">
              <div className="px-4 mb-2">
                <SearchBar />
              </div>
              <button
                className="px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors font-medium flex items-center justify-between"
                onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
              >
                <span>Categories</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${isCategoriesOpen ? 'rotate-180' : ''}`} />
              </button>
              {isCategoriesOpen && (
                <div className="px-4 pb-2">
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      to={`/category/${category.id}`}
                      className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                      onClick={() => {
                        setIsMenuOpen(false);
                        setIsCategoriesOpen(false);
                      }}
                    >
                      <span className="text-xl">{category.icon}</span>
                      <span className="font-display text-sm">{category.name}</span>
                    </Link>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-2 px-4 py-3">
                <button
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  onClick={() => setDark(!dark)}
                >
                  {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  <span>{dark ? "Light Mode" : "Dark Mode"}</span>
                </button>
              </div>
              {isConnected && address ? (
                <div className="mx-4 space-y-2">
                  <div className="px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Connected Wallet</p>
                    <p className="text-sm font-mono text-black dark:text-white break-all">{address}</p>
                  </div>
                  <DynamicWidget />
                  <button
                    onClick={() => {
                      disconnectWallet();
                      setIsMenuOpen(false);
                    }}
                    className="w-full px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    Disconnect
                  </button>
                </div>
              ) : (
                <button
                  className="mx-4 px-4 py-3 bg-primary hover:bg-primary/90 text-white rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => {
                    connectWallet();
                    setIsMenuOpen(false);
                  }}
                  disabled={isConnecting}
                >
                  {isConnecting ? 'Connecting...' : 'Sign in'}
                </button>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Secondary Navigation Bar - Below main nav, centered under search bar */}
      <div className={`hidden lg:block w-full sticky top-[64px] z-40 transition-all duration-300 text-black dark:text-white ${
        isScrolled 
          ? 'bg-bglight/80 dark:bg-bgdark/80 backdrop-blur-md' 
          : 'bg-bglight dark:bg-bgdark'
      }`}>
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex items-center justify-center gap-6 py-2 overflow-x-auto">
            <Link
              to="/"
              className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-sm font-medium whitespace-nowrap shrink-0 text-black dark:text-white"
            >
              <Home className="h-4 w-4" />
              <span>Home Favourites</span>
            </Link>
            <Link
              to="/shop"
              className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-sm font-medium whitespace-nowrap shrink-0 text-black dark:text-white"
            >
              <Store className="h-4 w-4" />
              <span>Discover Shops</span>
            </Link>
            <Link
              to="/"
              className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-sm font-medium whitespace-nowrap shrink-0 text-black dark:text-white"
            >
              <Gift className="h-4 w-4" />
              <span>Gifts</span>
            </Link>
            <Link
              to="/category"
              className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-sm font-medium whitespace-nowrap shrink-0 text-black dark:text-white"
            >
              Trending Now
            </Link>
            <Link
              to="/category/ekongnke"
              className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-sm font-medium whitespace-nowrap shrink-0 text-black dark:text-white"
            >
              Ekong Nke
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default NavBar;
