'use client';

import { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useSmartScroll } from '../hooks/useSmartScroll';
import EnhancedSearch from './EnhancedSearch';
import styles from './header.module.css';
import { scrollToTop } from '../utils/scrollUtils';

interface HeaderProps {
  onMenuStateChange?: (isOpen: boolean) => void;
}

const Header = forwardRef<{ toggleMobileMenu: () => void }, HeaderProps>(
  ({ onMenuStateChange }, ref) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const pathname = usePathname();

    // Use the smart scroll hook for better header behavior
    const isHeaderVisible = useSmartScroll({
      hideThreshold: 80,
      showOnTop: 10,
      onlyMobile: false,
      throttleMs: 8
    });

    // Set mounted state after component mounts
    useEffect(() => {
      setMounted(true);
    }, []);

    // Listen for mobile menu state changes from LayoutWrapper
    useEffect(() => {
      const handleMenuStateChange = (e: CustomEvent) => {
        if (e.detail && typeof e.detail.isOpen === 'boolean') {
          setIsMenuOpen(e.detail.isOpen);
        }
      };
      
      window.addEventListener('mobileMenuStateChanged', handleMenuStateChange as EventListener);
      return () => window.removeEventListener('mobileMenuStateChanged', handleMenuStateChange as EventListener);
    }, []);

    // Add body padding for fixed header on both mobile and desktop
    useEffect(() => {
      document.body.style.paddingTop = '76px';
      
      return () => {
        document.body.style.paddingTop = '0px';
      };
    }, []);

    // Check if current path matches the link
    const isActive = (path: string) => pathname === path;

    // Function to toggle the mobile menu
    const toggleMobileMenu = () => {
      const event = new CustomEvent('mobileMenuStateChanged', { 
        detail: { isOpen: !isMenuOpen } 
      });
      window.dispatchEvent(event);
    };
    
    // Expose methods to parent component via ref
    useImperativeHandle(ref, () => ({
      toggleMobileMenu
    }));

    // Add a function to handle the mobile search button click
    const handleMobileSearchButtonClick = () => {
      const event = new CustomEvent('openMobileMenuWithSearch', {
        detail: { focusSearch: true }
      });
      window.dispatchEvent(event);
    };

    // Handle link clicks to scroll to top
    const handleNavLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
      if (pathname === path) {
        e.preventDefault();
        scrollToTop({ instant: true });
      }
    };

    return (
      <header 
        className={`bg-white/95 backdrop-blur-md z-30 fixed top-0 left-0 right-0 border-b border-gray-100/50 ${
          !mounted 
            ? 'visible opacity-100 translate-y-0'
            : isMenuOpen 
              ? 'invisible opacity-0' 
              : isHeaderVisible 
                ? 'visible opacity-100 translate-y-0 transition-all duration-300 ease-out' 
                : 'visible opacity-100 -translate-y-full transition-all duration-300 ease-out'
        }`}
        style={mounted && isMenuOpen ? { transition: 'none' } : undefined}
      >
        <div className={styles.container}>
          {/* Mobile Layout */}
          <div className={styles.mobile}>
            {/* Left: Mobile Menu Button */}
            <div className="flex-shrink-0 z-40">
              <button
                onClick={toggleMobileMenu}
                className="text-primary hover:text-primary-dark transition-all duration-200 focus:outline-none p-3 rounded-full hover:bg-gray-100 active:scale-95 min-h-[48px] min-w-[48px] flex items-center justify-center"
                aria-label="Toggle menu"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>

            {/* Center: Logo */}
            <div className="flex-shrink-0 z-40 absolute left-1/2 transform -translate-x-1/2">
              <Link href="/" className="flex items-center" onClick={(e) => handleNavLinkClick(e, '/')}>
                <Image 
                  src="/images/new-logo-1.png" 
                  alt="Shree Manish Steel Furniture Industry" 
                  width={128}
                  height={64}
                  className="h-16"
                  style={{ width: 'auto', height: 'auto', maxHeight: '4rem' }}
                />
              </Link>
            </div>

            {/* Right: Search button */}
            <div className="flex-shrink-0 z-40">
              <button
                onClick={handleMobileSearchButtonClick}
                className="text-primary hover:text-primary-dark transition-colors focus:outline-none p-3 rounded-full hover:bg-gray-100 active:scale-95 min-h-[48px] min-w-[48px] flex items-center justify-center"
                aria-label="Search"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </div>
          </div>

          {/* Desktop Layout */}
          <div className={styles.desktop}>
            <div className="flex-shrink-0 z-40">
              <Link href="/" className="flex items-center" onClick={(e) => handleNavLinkClick(e, '/')}>
                <Image 
                  src="/images/new-logo-1.png" 
                  alt="Shree Manish Steel Furniture Industry" 
                  width={140}
                  height={56}
                  className="h-14"
                  style={{ width: 'auto', height: 'auto', maxHeight: '3.5rem' }}
                />
              </Link>
            </div>

            <nav aria-label="Main navigation" className={styles.navigation}>
              <ul className={styles.links}>
                <li>
                  <Link href="/" onClick={(e) => handleNavLinkClick(e, '/')} className={`text-sm font-medium uppercase leading-relaxed tracking-tight transition-colors ${isActive('/') ? 'text-primary border-b-2 border-primary' : 'text-gray-700 hover:text-primary'}`}>
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/products" onClick={(e) => handleNavLinkClick(e, '/products')} className={`text-sm font-medium uppercase leading-relaxed tracking-tight transition-colors ${isActive('/products') ? 'text-primary border-b-2 border-primary' : 'text-gray-700 hover:text-primary'}`}>
                    Products
                  </Link>
                </li>
                <li>
                  <Link href="/catalogue" onClick={(e) => handleNavLinkClick(e, '/catalogue')} aria-current={isActive('/catalogue') ? 'page' : undefined} className={`text-sm font-medium uppercase leading-relaxed tracking-tight transition-colors ${isActive('/catalogue') ? 'text-primary border-b-2 border-primary' : 'text-gray-700 hover:text-primary'}`}>
                    Catalogue
                  </Link>
                </li>
                <li>
                  <Link href="/gallery" onClick={(e) => handleNavLinkClick(e, '/gallery')} className={`text-sm font-medium uppercase leading-relaxed tracking-tight transition-colors ${isActive('/gallery') ? 'text-primary border-b-2 border-primary' : 'text-gray-700 hover:text-primary'}`}>
                    Gallery
                  </Link>
                </li>
                <li>
                  <Link href="/about" onClick={(e) => handleNavLinkClick(e, '/about')} className={`text-sm font-medium uppercase leading-relaxed tracking-tight transition-colors ${isActive('/about') ? 'text-primary border-b-2 border-primary' : 'text-gray-700 hover:text-primary'}`}>
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/contact" onClick={(e) => handleNavLinkClick(e, '/contact')} className={`text-sm font-medium uppercase leading-relaxed tracking-tight transition-colors ${isActive('/contact') ? 'text-primary border-b-2 border-primary' : 'text-gray-700 hover:text-primary'}`}>
                    Contact us
                  </Link>
                </li>
                <li>
                  <Link href="/custom-order" onClick={(e) => handleNavLinkClick(e, '/custom-order')} className="bg-accent text-primary text-sm font-medium uppercase leading-relaxed tracking-tight px-4 py-2 rounded-md hover:bg-accent/80 transition-colors">
                    Customized Order
                  </Link>
                </li>
              </ul>
            </nav>

            {/* Search Bar - Right */}
            <div className={styles.actions}>
              <Link href="/be-a-dealer" onClick={(e) => handleNavLinkClick(e, '/be-a-dealer')} aria-current={isActive('/be-a-dealer') ? 'page' : undefined} className={`site-dealer-link whitespace-nowrap border-l border-gray-200 py-2 pl-4 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-primary ${isActive('/be-a-dealer') ? 'text-primary underline underline-offset-4' : 'text-gray-800 hover:text-primary'}`}>
                Be a Dealer
              </Link>
              <button type="button" onClick={handleMobileSearchButtonClick} className="2xl:hidden flex h-11 w-11 items-center justify-center text-primary focus-visible:ring-2 focus-visible:ring-primary" aria-label="Search products">
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </button>
              <div className="hidden 2xl:block w-56">
                <EnhancedSearch
                  placeholder="Search products..."
                  className="w-56"
                  showSuggestions={true}
                />
              </div>
            </div>
          </div>
        </div>
      </header>
    );
  }
);

Header.displayName = 'Header';

export default Header;
