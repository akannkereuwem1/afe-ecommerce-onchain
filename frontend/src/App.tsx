import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import About from './pages/About';
import SearchResults from './pages/SearchResults';
import Category from './pages/Category';
import Product from './pages/Product';
import Shop from './pages/Shop';
import NotFound from './pages/NotFound';
import SellerOnboard from './pages/SellerOnboard';
import SellerDashboard from './pages/SellerDashboard';
import VerifySellers from './pages/Admin/VerifySellers';
import NavBar from './components/NavBar';
import Footer from './components/Footer';
import HelpWidget from './components/HelpWidget';

function App() {
  return (
    <div>
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/category" element={<Category />} />
        <Route path="/category/:id" element={<Category />} />
        <Route path="/product" element={<Product />} />
        <Route path="/about" element={<About />} />
        <Route path="/searchres" element={<SearchResults />} />
        <Route path="/seller/onboard" element={<SellerOnboard />} />
        <Route path="/seller/dashboard/*" element={<SellerDashboard />} />
        <Route path="/admin/verify-sellers" element={<VerifySellers />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
      <HelpWidget />
    </div>
  );
}

export default App;
