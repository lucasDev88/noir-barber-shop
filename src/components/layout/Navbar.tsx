import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import { Icons } from '../ui/Icons';

const Navbar = () => {
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-barber-950/80 backdrop-blur-heavy border-b border-white/10">
      <div className="max-w-4xl mx-auto flex justify-between items-center px-4 h-16">
        <div className="flex items-center">
          <Link to="/" className="text-2xl font-bold text-accent-400">
            NOIR
          </Link>
        </div>
        <div className="hidden md:flex items-center space-x-8">
          <Link to="/" className="text-gray-300 hover:text-white transition-colors font-medium">
            Home
          </Link>
          <Link to="/services" className="text-gray-300 hover:text-white transition-colors font-medium">
            Serviços
          </Link>
          <Link to="/booking" className="text-gray-300 hover:text-white transition-colors font-medium">
            Agendar
          </Link>
          <Link to="/profile" className="text-gray-300 hover:text-white transition-colors font-medium">
            Perfil
          </Link>
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/booking')}>
            <Icons name="calendar-plus" className="w-4 h-4 mr-1" />
            Agendar
          </Button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;