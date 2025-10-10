import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface Vendor {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  status: string;
  name: string;
  shopName?: string;
  description?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  phone?: string;
  mondayHours?: string;
  tuesdayHours?: string;
  wednesdayHours?: string;
  thursdayHours?: string;
  fridayHours?: string;
  saturdayHours?: string;
  sundayHours?: string;
}

interface VendorRegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  shopName: string;
  description?: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  mondayHours?: string;
  tuesdayHours?: string;
  wednesdayHours?: string;
  thursdayHours?: string;
  fridayHours?: string;
  saturdayHours?: string;
  sundayHours?: string;
}

interface VendorAuthContextType {
  vendor: Vendor | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: VendorRegisterData) => Promise<void>;
  logout: () => void;
}

const VendorAuthContext = createContext<VendorAuthContextType | undefined>(undefined);

export const useVendorAuth = () => {
  const context = useContext(VendorAuthContext);
  if (context === undefined) {
    throw new Error('useVendorAuth must be used within a VendorAuthProvider');
  }
  return context;
};

export const VendorAuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // Check for existing vendor session on mount
  useEffect(() => {
    const storedVendor = localStorage.getItem("vendor");
    const token = localStorage.getItem("vendorToken");
    
    if (storedVendor && token) {
      try {
        setVendor(JSON.parse(storedVendor));
      } catch (error) {
        console.error("Error parsing stored vendor data:", error);
        localStorage.removeItem("vendor");
        localStorage.removeItem("vendorToken");
      }
    }
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/vendor/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Login failed');
      }

      const data = await response.json();
      
      // Store vendor data and token
      localStorage.setItem("vendor", JSON.stringify(data.vendor));
      localStorage.setItem("vendorToken", data.accessToken);
      setVendor(data.vendor);
      
      toast.success("Login successful");
      navigate("/vendor/dashboard");
    } catch (error) {
      console.error("Login error:", error);
      toast.error(error instanceof Error ? error.message : "Login failed");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: VendorRegisterData) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/vendor/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Registration failed');
      }

      const responseData = await response.json();
      
      toast.success("Registration successful! Please wait for admin approval.");
      navigate("/vendor/login");
    } catch (error) {
      console.error("Registration error:", error);
      toast.error(error instanceof Error ? error.message : "Registration failed");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("vendor");
    localStorage.removeItem("vendorToken");
    setVendor(null);
    toast.success("Logged out successfully");
    navigate("/vendor/login");
  };

  const value = {
    vendor,
    isLoading,
    login,
    register,
    logout,
  };

  return (
    <VendorAuthContext.Provider value={value}>
      {children}
    </VendorAuthContext.Provider>
  );
};
