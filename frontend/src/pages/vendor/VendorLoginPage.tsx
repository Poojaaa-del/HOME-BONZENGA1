import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useVendorAuth } from '@/contexts/VendorAuthContext';
import { 
  Store, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff,
  ArrowLeft
} from 'lucide-react';

const VendorLoginPage = () => {
  const { login, isLoading } = useVendorAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      alert('Please fill in all fields');
      return;
    }

    try {
      await login(formData.email, formData.password);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdf6f0] to-[#f8e8e0] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="border-0 shadow-2xl bg-white/95 backdrop-blur-sm">
          <CardHeader className="text-center pb-8">
            <div className="flex items-center justify-center mb-4 relative">
              <Link 
                to="/" 
                className="absolute left-0 p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-[#4e342e]" />
              </Link>
              <div className="w-16 h-16 bg-gradient-to-r from-[#4e342e] to-[#6d4c41] rounded-2xl flex items-center justify-center">
                <Store className="w-8 h-8 text-white" />
              </div>
            </div>
            <CardTitle className="text-3xl font-serif text-[#4e342e]">
              Vendor Login
            </CardTitle>
            <CardDescription className="text-lg text-[#6d4c41] mt-2">
              Access your vendor dashboard
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="pl-10 border-[#f8d7da]/30 focus:border-[#4e342e]"
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={handleInputChange}
                    className="pl-10 pr-10 border-[#f8d7da]/30 focus:border-[#4e342e]"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <Eye className="w-4 h-4 text-muted-foreground" />
                    )}
                  </button>
                </div>
              </div>

              <Button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-[#4e342e] to-[#6d4c41] hover:from-[#3b2c26] hover:to-[#5a3520] text-white py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
              >
                {isLoading ? "Signing In..." : "Sign In"}
              </Button>

              <div className="text-center space-y-2">
                <div>
                  <span className="text-[#6d4c41]">Don't have an account? </span>
                  <Link 
                    to="/vendor/register" 
                    className="text-[#4e342e] font-semibold hover:underline"
                  >
                    Register as Vendor
                  </Link>
                </div>
                <div>
                  <Link 
                    to="/login" 
                    className="text-sm text-[#6d4c41] hover:text-[#4e342e] hover:underline"
                  >
                    Customer Login
                  </Link>
                </div>
              </div>
            </form>

            {/* Demo Credentials */}
            <div className="mt-8 p-4 bg-[#fdf6f0] rounded-lg border border-[#f8d7da]/30">
              <h4 className="font-semibold text-[#4e342e] mb-2">Demo Credentials</h4>
              <div className="text-sm text-[#6d4c41] space-y-1">
                <p><strong>Email:</strong> vendor@homebonzenga.com</p>
                <p><strong>Password:</strong> Vendor@123</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default VendorLoginPage;
