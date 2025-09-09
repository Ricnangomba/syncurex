import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { 
  Pill, 
  CalendarDays, 
  LineChart, 
  Home, 
  User, 
  Menu, 
  X, 
  LogOut,
  Bell
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const { signOut, user } = useAuth();
  const location = useLocation();

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: <Home className="mr-2 h-4 w-4 sm:h-5 sm:w-5" /> },
    { name: 'Medications', path: '/medications', icon: <Pill className="mr-2 h-4 w-4 sm:h-5 sm:w-5" /> },
    { name: 'Appointments', path: '/appointments', icon: <CalendarDays className="mr-2 h-4 w-4 sm:h-5 sm:w-5" /> },
    { name: 'Health Tracker', path: '/health-tracker', icon: <LineChart className="mr-2 h-4 w-4 sm:h-5 sm:w-5" /> },
    { name: 'Profile', path: '/profile', icon: <User className="mr-2 h-4 w-4 sm:h-5 sm:w-5" /> },
  ];

  console.log("Layout loaded");

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5">
      {/* Mobile sidebar overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black/50 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Mobile header */}
      <div className="fixed top-0 left-0 right-0 z-30 bg-white/90 backdrop-blur-md shadow-sm md:hidden border-b border-primary/10">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="text-primary hover:bg-primary/10 h-10 w-10 mr-2 flex-shrink-0"
            >
              {isSidebarOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
            <div className="flex items-center ml-2">
              <img 
                src="/lovable-uploads/6cdf4fea-4464-4437-b9f8-2b254699d321.png" 
                alt="Syncurex Logo" 
                className="h-8 w-auto"
              />
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <Button variant="ghost" size="icon" className="text-primary hover:bg-primary/10 h-8 w-8">
              <Bell className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-white/95 backdrop-blur-md transition-transform duration-300 ease-in-out md:hidden ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full pt-14 pb-4 px-3">
          <div className="flex items-center mb-8 mt-2 px-2">
            <img 
              src="/lovable-uploads/6cdf4fea-4464-4437-b9f8-2b254699d321.png" 
              alt="Syncurex Logo" 
              className="h-14 w-auto"
            />
          </div>
          <nav className="space-y-1 flex-1 overflow-y-auto">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  location.pathname === link.path
                    ? 'bg-gradient-to-r from-primary/20 to-secondary/10 text-primary font-semibold border border-primary/20'
                    : 'text-gray-600 hover:bg-primary/10 hover:text-primary'
                }`}
                onClick={() => setIsSidebarOpen(false)}
              >
                {link.icon}
                {link.name}
              </Link>
            ))}
          </nav>
          <div className="mt-4 px-2">
            <Button 
              variant="outline"
              size="sm"
              className="flex w-full items-center border-primary text-primary hover:bg-primary hover:text-white transition-all duration-200" 
              onClick={() => signOut()}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
        <div className="flex flex-col flex-grow border-r border-primary/10 bg-white/80 backdrop-blur-md shadow-sm overflow-y-auto">
          <div className="flex items-center justify-center h-16 px-4 border-b border-primary/10">
            <img 
              src="/lovable-uploads/6cdf4fea-4464-4437-b9f8-2b254699d321.png" 
              alt="Syncurex Logo" 
              className="h-16 w-auto"
            />
          </div>
          <div className="flex-grow flex flex-col px-4 py-6">
            <nav className="flex-1 space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                    location.pathname === link.path
                      ? 'bg-gradient-to-r from-primary/20 to-secondary/10 text-primary font-semibold border border-primary/20'
                      : 'text-gray-600 hover:bg-primary/10 hover:text-primary'
                  }`}
                >
                  {link.icon}
                  {link.name}
                </Link>
              ))}
            </nav>
            <div className="mt-auto pt-4">
              <Button 
                variant="outline"
                className="flex w-full items-center justify-center border-primary text-primary hover:bg-primary hover:text-white transition-all duration-200" 
                onClick={() => signOut()}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col flex-1 md:ml-64 pt-14 md:pt-0 min-h-screen">
        <div className="flex-1">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Layout;
