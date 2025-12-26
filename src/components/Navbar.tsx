import { Link, useLocation } from 'react-router-dom';
import { siteConfig } from '../config';
import { useState } from 'react';
import temecheLogo from '../temechelogo.png'; // ✅ Import logo correctly

export default function Navbar() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;
  const toggleMenu = () => setIsOpen(!isOpen);

  const linkClasses = (path: string, isMobile = false) => `
    px-4 py-2 rounded-lg font-medium transition-all duration-300
    ${isMobile ? 'block w-full text-center' : ''}
    ${isActive(path) ? 'text-white' : 'text-black hover:bg-gray-100'}
  `;
  
  const linkStyles = (path: string) =>
    isActive(path) ? { backgroundColor: siteConfig.primaryColor } : {};

  const navItems = [
    { to: '/', label: 'About Me' },
    { to: '/projects', label: 'Projects' },
    { to: '/blog', label: 'Blog' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* ✅ Logo */}
          <div className="flex-shrink-0 flex items-center h-16 mr-auto lg:mr-0">
            <Link to="/">
              <img
                src={temecheLogo}
                alt="Temechew Dessie Logo"
                className="h-10 w-auto"
              />
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden lg:flex justify-center items-center space-x-8 lg:mx-auto">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={linkClasses(item.to)}
                style={linkStyles(item.to)}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMenu}
            className="lg:hidden w-10 h-10 relative flex justify-center items-center p-2 rounded-md hover:bg-gray-100 transition-colors duration-300 ml-auto"
            aria-expanded={isOpen}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
          >
            <div className="w-5 h-3 relative">
              <span
                className={`block h-0.5 w-5 bg-black rounded transition-all duration-300 ease-in-out
                  ${isOpen
                    ? 'absolute top-1/2 -translate-y-1/2 rotate-45'
                    : 'absolute top-0'}`}
              />
              <span
                className={`block h-0.5 w-5 bg-black rounded transition-all duration-300 ease-in-out
                  ${isOpen
                    ? 'absolute top-1/2 -translate-y-1/2 -rotate-45'
                    : 'absolute bottom-0'}`}
              />
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`${isOpen ? 'block' : 'hidden'} lg:hidden border-t border-gray-200`}>
        <div className="px-2 pt-2 pb-3 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={linkClasses(item.to, true)}
              style={linkStyles(item.to)}
              onClick={() => setIsOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
