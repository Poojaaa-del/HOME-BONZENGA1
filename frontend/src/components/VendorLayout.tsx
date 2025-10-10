import React from 'react';
import VendorNavigation from './VendorNavigation';

interface VendorLayoutProps {
  children: React.ReactNode;
}

const VendorLayout: React.FC<VendorLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdf6f0] to-[#f8e8e0]">
      <VendorNavigation />
      <main className="pt-16">
        {children}
      </main>
    </div>
  );
};

export default VendorLayout;
