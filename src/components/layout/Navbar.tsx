import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { db } from '../../lib/supabase';
import { 
  Sun, Moon, Bell, Search, LogOut, User, Settings, Menu, X, 
  BookOpen, Calendar, HelpCircle, FileCode, GraduationCap 
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{
    posts: any[];
    events: any[];
    queries: any[];
    projects: any[];
  }>({ posts: [], events: [], queries: [], projects: [] });
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Load unread notifications count
  useEffect(() => {
    if (!user) return;
    const fetchUnreadCount = async () => {
      const count = await db.getUnreadNotificationsCount();
      setUnreadNotifCount(count);
    };
    fetchUnreadCount();
    
    // Refresh count every 15 seconds
    const interval = setInterval(fetchUnreadCount, 15000);
    return () => clearInterval(interval);
  }, [user]);

  // Live search logic
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults({ posts: [], events: [], queries: [], projects: [] });
      return;
    }

    const performSearch = async () => {
      try {
        const lowerQuery = searchQuery.toLowerCase();
        
        const [postsList, eventsList, queriesList, projectsList] = await Promise.all([
          db.getPosts(),
          db.getEvents(),
          db.getQueries(),
          db.getProjects()
        ]);

        const posts = postsList || [];
        const events = eventsList || [];
        const queries = queriesList || [];
        const projects = projectsList || [];

        setSearchResults({
          posts: posts.filter(p => p && p.content && p.content.toLowerCase().includes(lowerQuery)).slice(0, 3),
          events: events.filter(e => e && (e.title || e.description) && ((e.title && e.title.toLowerCase().includes(lowerQuery)) || (e.description && e.description.toLowerCase().includes(lowerQuery)))).slice(0, 3),
          queries: queries.filter(q => q && (q.subject || q.content) && ((q.subject && q.subject.toLowerCase().includes(lowerQuery)) || (q.content && q.content.toLowerCase().includes(lowerQuery)))).slice(0, 3),
          projects: projects.filter(pr => pr && (pr.title || pr.description) && ((pr.title && pr.title.toLowerCase().includes(lowerQuery)) || (pr.description && pr.description.toLowerCase().includes(lowerQuery)))).slice(0, 3)
        });
      } catch (err) {
        console.error('Search failed:', err);
      }
    };

    const delayDebounce = setTimeout(performSearch, 300);
    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchFocused(false);
      navigate(`/feed?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const navLinks = [
    { label: 'Feed', path: '/feed', icon: <BookOpen className="w-4 h-4" /> },
    { label: 'Events', path: '/events', icon: <Calendar className="w-4 h-4" /> },
    { label: 'Queries', path: '/queries', icon: <HelpCircle className="w-4 h-4" /> },
    { label: 'Projects', path: '/projects', icon: <FileCode className="w-4 h-4" /> },
    { label: 'Leaderboard', path: '/leaderboard', icon: <GraduationCap className="w-4 h-4" /> },
  ];

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const hasResults = 
    searchResults.posts.length > 0 ||
    searchResults.events.length > 0 ||
    searchResults.queries.length > 0 ||
    searchResults.projects.length > 0;

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-white/80 border-b border-gray-150 dark:bg-gray-950/85 dark:border-gray-800/40 backdrop-blur-md z-40 transition-colors duration-250">
      <div className="max-w-7xl mx-auto h-full px-4 flex items-center justify-between gap-4">
        
        {/* Logo */}
        <Link to={user ? "/feed" : "/"} className="flex items-center gap-2 flex-shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-violet-500/20">
            C
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:to-indigo-400 hidden sm:inline-block font-poppins">
            CampusXConnect
          </span>
        </Link>

        {/* Global Live Search (Desktop) */}
        {user && (
          <div ref={searchRef} className="relative flex-grow max-w-md hidden md:block">
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <input
                type="text"
                placeholder="Search posts, events, projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                className="w-full pl-10 pr-4 py-1.5 rounded-full border border-gray-200 bg-gray-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 dark:bg-gray-900/40 dark:border-gray-800 dark:text-gray-200 dark:focus:bg-gray-900 transition-all font-inter"
              />
              <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-gray-400" />
            </form>

            {/* Live Search Dropdown */}
            {isSearchFocused && searchQuery.trim().length >= 2 && (
              <div className="absolute top-12 left-0 right-0 bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800/80 rounded-2xl shadow-xl p-4 max-h-[420px] overflow-y-auto backdrop-blur-md">
                {hasResults ? (
                  <div className="flex flex-col gap-4">
                    {searchResults.posts.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                          <BookOpen className="w-3.5 h-3.5" /> Posts
                        </h4>
                        <div className="flex flex-col gap-1">
                          {searchResults.posts.map(p => (
                            <Link 
                              key={p.id} 
                              to={`/feed`}
                              onClick={() => setIsSearchFocused(false)}
                              className="text-xs text-gray-700 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-400 py-1 block truncate"
                            >
                              {p.content}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                    {searchResults.events.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> Events
                        </h4>
                        <div className="flex flex-col gap-1">
                          {searchResults.events.map(e => (
                            <Link 
                              key={e.id} 
                              to={`/events`}
                              onClick={() => setIsSearchFocused(false)}
                              className="text-xs text-gray-700 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-400 py-1 block truncate"
                            >
                              {e.title}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                    {searchResults.queries.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                          <HelpCircle className="w-3.5 h-3.5" /> Queries
                        </h4>
                        <div className="flex flex-col gap-1">
                          {searchResults.queries.map(q => (
                            <Link 
                              key={q.id} 
                              to={`/queries`}
                              onClick={() => setIsSearchFocused(false)}
                              className="text-xs text-gray-700 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-400 py-1 block truncate"
                            >
                              [{q.subject}] {q.content}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                    {searchResults.projects.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                          <FileCode className="w-3.5 h-3.5" /> Projects
                        </h4>
                        <div className="flex flex-col gap-1">
                          {searchResults.projects.map(pr => (
                            <Link 
                              key={pr.id} 
                              to={`/projects`}
                              onClick={() => setIsSearchFocused(false)}
                              className="text-xs text-gray-700 dark:text-gray-300 hover:text-violet-600 dark:hover:text-violet-400 py-1 block truncate"
                            >
                              {pr.title}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 text-center py-2">No results matching "{searchQuery}"</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Navigation & Controls */}
        <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
          
          {/* Main Route Nav Links (Desktop) */}
          {user && (
            <div className="hidden lg:flex items-center gap-1.5">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                      isActive 
                        ? 'bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-400' 
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-300 dark:hover:text-gray-100 dark:hover:bg-gray-900/50'
                    }`}
                  >
                    {link.icon}
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-gray-250 transition-all shadow-sm border border-transparent dark:border-gray-800/40"
            title="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* User Controls */}
          {user ? (
            <>
              {/* Notification Bell */}
              <Link
                to="/notifications"
                className="relative p-2 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-gray-250 transition-all border border-transparent dark:border-gray-800/40"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-[10px] text-white flex items-center justify-center font-bold animate-pulse">
                    {unreadNotifCount}
                  </span>
                )}
              </Link>

              {/* Profile Dropdown Trigger */}
              <div ref={profileRef} className="relative">
                <button
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-900 transition-all"
                >
                  <img
                    src={user.avatar_url}
                    alt={user.full_name || 'Avatar'}
                    className="w-8 h-8 rounded-full object-cover border border-violet-200/55 dark:border-gray-800"
                  />
                </button>

                {/* Profile Dropdown */}
                {isProfileDropdownOpen && (
                  <div className="absolute right-0 top-12 w-52 bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800/80 rounded-2xl shadow-xl py-2 z-50 backdrop-blur-md flex flex-col">
                    <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800/60">
                      <p className="text-sm font-semibold text-gray-850 dark:text-gray-150 truncate">
                        {user.full_name || 'Setup Profile'}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 truncate capitalize">
                        {user.role}
                      </p>
                    </div>

                    <Link
                      to={`/profile/${user.id}`}
                      onClick={() => setIsProfileDropdownOpen(false)}
                      className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 flex items-center gap-2.5 transition-colors"
                    >
                      <User className="w-4 h-4 text-gray-400" /> My Profile
                    </Link>

                    <Link
                      to="/settings"
                      onClick={() => setIsProfileDropdownOpen(false)}
                      className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 flex items-center gap-2.5 transition-colors"
                    >
                      <Settings className="w-4 h-4 text-gray-400" /> Settings
                    </Link>

                    <hr className="my-1 border-gray-100 dark:border-gray-800/60" />

                    <button
                      onClick={handleLogout}
                      className="px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:text-rose-450 dark:hover:bg-rose-950/20 text-left flex items-center gap-2.5 transition-colors"
                    >
                      <LogOut className="w-4 h-4 text-rose-400" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-1.5 rounded-full text-sm font-medium text-gray-650 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="px-4 py-1.5 rounded-full text-sm font-medium bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:shadow-lg hover:shadow-violet-500/15 transition-all"
              >
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          {user && (
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-900 transition-all"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}

        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {user && isMobileMenuOpen && (
        <div className="absolute top-16 left-0 right-0 bg-white/95 border-b border-gray-150 dark:bg-gray-950/95 dark:border-gray-800/80 backdrop-blur-lg flex flex-col p-4 gap-2 lg:hidden shadow-lg z-50">
          <form onSubmit={handleSearchSubmit} className="relative w-full mb-3 md:hidden">
            <input
              type="text"
              placeholder="Search posts, events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-1.5 rounded-full border border-gray-200 dark:border-gray-850 dark:bg-gray-900/60 dark:text-gray-200 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
            <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-gray-400" />
          </form>
          
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-400' 
                    : 'text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100'
                }`}
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </nav>
  );
};
