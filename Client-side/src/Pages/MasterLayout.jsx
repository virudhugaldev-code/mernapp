import Header from '../Components/Header'
import Footer from '../Components/Footer'
import Banner from '../Components/Banner';
import ProductCard from '../Components/ProductCard';
import Suggestion from '../Components/Suggestion';
const MasterLayout = ({ children }) => {
  return (
    <div className="app-wrapper">
      <Header />
      <Banner />
      {/* Main content area */}
      <main className="main-content"><ProductCard/></main>
      <Suggestion/>
      <Footer />
    </div>
  );
};

export default MasterLayout;