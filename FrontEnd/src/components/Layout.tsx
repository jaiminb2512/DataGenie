import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Database,
  Sun,
  Moon,
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useViewMode } from '../contexts/ViewModeContext';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { viewMode, setViewMode } = useViewMode();
  const [searchTerm, setSearchTerm] = useState('');

  // Get entries count for the header (optional usage)
  const { data: entriesData } = useQuery({
    queryKey: ['entries', 1, 1],
    queryFn: () => apiService.getAllEntries(1, 1),
    enabled: location.pathname === '/entries',
  });

  const entriesCount = entriesData?.pagination?.total || 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation Bar */}
      <nav className="bg-white shadow-sm border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left side - Logo or Title */}
            <div className="flex items-center">
              <Link
                to="/entries"
                className="flex items-center text-xl font-semibold text-gray-900 dark:text-gray-100 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
              >
                <Database className="w-6 h-6 mr-2" />
                All Entries
              </Link>
            </div>

            {/* Right side - Navigation Buttons */}
            <div className="flex items-center space-x-2 sm:space-x-4">
              {/* Go to Search Page */}
              <button
                onClick={() => navigate('/')}
                className={`p-2 rounded-md transition-colors ${
                  location.pathname === '/'
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                } hover:bg-gray-100 dark:hover:bg-gray-700`}
                title="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Go to Entries Page */}
              <button
                onClick={() => navigate('/entries')}
                className={`p-2 rounded-md transition-colors ${
                  location.pathname === '/entries'
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                } hover:bg-gray-100 dark:hover:bg-gray-700`}
                title="All Entries"
              >
                <Database className="w-5 h-5" />
              </button>

              {/* Add Entry Button */}
              <button
                onClick={() => navigate('/add')}
                className={`p-2 rounded-md transition-colors ${
                  location.pathname === '/add'
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                } hover:bg-gray-100 dark:hover:bg-gray-700`}
                title="Add Entry"
              >
                <Plus className="w-5 h-5" />
              </button>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'light' ? (
                  <Moon className="w-5 h-5" />
                ) : (
                  <Sun className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
};
