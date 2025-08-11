import { useState, useEffect, useRef } from 'react';
import { Link } from 'wouter';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Button } from '@/components/ui/button';
import { Tv, User, LogOut, ChevronDown } from 'lucide-react';

export function Navigation() {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [showBoardMenu, setShowBoardMenu] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleLogin = () => {
    window.location.href = '/auth';
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/';
    } catch (error) {
      console.error('Logout failed:', error);
      window.location.href = '/';
    }
  };

  // Close board menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowBoardMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/">
              <div className="flex items-center cursor-pointer">
                <Tv className="text-red-600 w-8 h-8 mr-3" />
                <h1 className="text-xl font-bold text-gray-800" data-testid="app-title">
                  {t('app.title')}
                </h1>
              </div>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              href="/"
              className="text-gray-700 hover:text-red-600 transition-colors font-medium"
              data-testid="nav-home"
            >
              홈
            </Link>
            <Link
              href="/recipes"
              className="text-gray-700 hover:text-red-600 transition-colors font-medium"
              data-testid="nav-recipes"
            >
              레시피
            </Link>
            <Link
              href="/expressions"
              className="text-gray-700 hover:text-red-600 transition-colors font-medium"
              data-testid="nav-expressions"
            >
              한국어 표현
            </Link>
            <Link
              href="/travel"
              className="text-gray-700 hover:text-red-600 transition-colors font-medium"
              data-testid="nav-travel"
            >
              여행지
            </Link>
            
            {/* Board dropdown - Only show when authenticated */}
            {isAuthenticated && (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setShowBoardMenu(!showBoardMenu)}
                  className="text-gray-700 hover:text-red-600 transition-colors font-medium flex items-center"
                  data-testid="nav-boards"
                >
                  게시판
                  <ChevronDown className="ml-1 w-4 h-4" />
                </button>
                
                {showBoardMenu && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                    <div className="py-1">
                      <Link
                        href="/boards/recipes"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600"
                        data-testid="nav-board-recipes"
                        onClick={() => setShowBoardMenu(false)}
                      >
                        레시피 게시판
                      </Link>
                      <Link
                        href="/boards/expressions"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600"
                        data-testid="nav-board-expressions"
                        onClick={() => setShowBoardMenu(false)}
                      >
                        표현 게시판
                      </Link>
                      <Link
                        href="/boards/travel"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600"
                        data-testid="nav-board-travel"
                        onClick={() => setShowBoardMenu(false)}
                      >
                        여행 게시판
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-4">
            <LanguageSwitcher />
            
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                {user?.profileImageUrl && (
                  <img
                    src={user.profileImageUrl}
                    alt="Profile"
                    className="w-8 h-8 rounded-full object-cover"
                    data-testid="user-avatar"
                  />
                )}
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  size="sm"
                  className="text-red-600 border-red-600 hover:bg-red-50"
                  data-testid="logout-button"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  {t('nav.logout')}
                </Button>
              </div>
            ) : (
              <Button
                onClick={handleLogin}
                className="bg-red-600 text-white hover:bg-red-700"
                data-testid="login-button"
              >
                <User className="w-4 h-4 mr-2" />
                {t('nav.login')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
