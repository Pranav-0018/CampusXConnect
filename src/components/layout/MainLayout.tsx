import React, { useState, useEffect } from 'react';
import { Navbar } from './Navbar';
import { SidebarLeft } from './SidebarLeft';
import { SidebarRight } from './SidebarRight';
import { ChevronUp } from 'lucide-react';
import { useLocation } from 'react-router-dom';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const location = useLocation();

  // Scroll detection for "Back to Top" button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Determine path headers for breadcrumbs
  const getBreadcrumbs = () => {
    const path = location.pathname.substring(1);
    if (!path) return 'Dashboard';
    
    if (path.startsWith('profile/')) {
      return 'Profiles / Student Details';
    }

    return path.charAt(0).toUpperCase() + path.slice(1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-gray-50/50 via-white to-gray-50/50 dark:from-gray-950 dark:via-gray-900/90 dark:to-gray-950 text-gray-800 dark:text-gray-150 transition-colors duration-250">
      
      {/* Top Navbar */}
      <Navbar />

      {/* Main Grid Workspace */}
      <div className="max-w-7xl mx-auto px-4 pt-24 pb-12">
        
        {/* Breadcrumbs Indicator */}
        <div className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-550 mb-6 px-1 font-inter">
          <span>CampusXConnect</span>
          <span>/</span>
          <span className="font-medium text-gray-550 dark:text-gray-400">{getBreadcrumbs()}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column (Left Sidebar) */}
          <aside className="md:col-span-1 lg:col-span-3 order-2 md:order-1 lg:block">
            <SidebarLeft />
          </aside>

          {/* Center Column (Main Dynamic Content Page) */}
          <main className="col-span-1 md:col-span-3 lg:col-span-6 order-1 md:order-2">
            {children}
          </main>

          {/* Right Column (Right Sidebar) */}
          <aside className="hidden lg:block lg:col-span-3 order-3">
            <SidebarRight />
          </aside>

        </div>
      </div>

      {/* Back to Top floating button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 p-3 rounded-full bg-violet-600 text-white shadow-lg hover:bg-violet-700 hover:scale-110 active:scale-95 transition-all z-40"
          title="Scroll to top"
        >
          <ChevronUp className="w-5 h-5 stroke-[2.5]" />
        </button>
      )}
    </div>
  );
};
