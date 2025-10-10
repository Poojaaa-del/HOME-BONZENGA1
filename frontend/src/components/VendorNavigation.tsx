import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useVendorAuth } from '@/contexts/VendorAuthContext';
import { 
  Store, 
  Package, 
  Scissors, 
  Users, 
  Calendar, 
  DollarSign, 
  Settings, 
  LogOut,
  Menu,
  X
} from 'lucide-react';

const VendorNavigation = () => {
  const { vendor, logout } = useVendorAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
  };

  const navigationItems = [
    { 
      path: '/vendor/dashboard', 
      label: 'Dashboard', 
      icon: Store 
    },
    { 
      path: '/vendor/products', 
      label: 'Products', 
      icon: Package 
    },
    { 
      path: '/vendor/services', 
      label: 'Services', 
      icon: Scissors 
    },
    { 
      path: '/vendor/employees', 
      label: 'Employees', 
      icon: Users 
    },
    { 
      path: '/vendor/appointments', 
      label: 'Appointments', 
      icon: Calendar 
    },
    { 
      path: '/vendor/revenue', 
      label: 'Revenue', 
      icon: DollarSign 
    },
    { 
      path: '/vendor/profile', 
      label: 'Profile', 
      icon: Settings 
    }
  ];

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <nav className="bg-white border-b border-[#f8d7da]/30 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/vendor/dashboard" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-[#4e342e] to-[#6d4c41] rounded-xl flex items-center justify-center">
                <Store className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-serif font-bold text-[#4e342e]">
                  {vendor?.shopName || 'Vendor Dashboard'}
                </h1>
                <p className="text-xs text-[#6d4c41] leading-none">Business Portal</p>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive(item.path)
                      ? 'bg-[#4e342e] text-white shadow-md'
                      : 'text-[#4e342e] hover:bg-[#f8d7da]/20 hover:text-[#6d4c41]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            
            {/* Logout Button */}
            <div className="ml-4 pl-4 border-l border-[#f8d7da]/30">
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-[#4e342e] hover:bg-[#f8d7da]/20"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-[#f8d7da]/30 bg-white">
            <div className="py-4 space-y-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive(item.path)
                        ? 'bg-[#4e342e] text-white'
                        : 'text-[#4e342e] hover:bg-[#f8d7da]/20'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              
              {/* Mobile Logout Button */}
              <div className="pt-4 border-t border-[#f8d7da]/30">
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  className="w-full border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default VendorNavigation;
