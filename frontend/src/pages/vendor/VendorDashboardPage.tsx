import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useVendorAuth } from '@/contexts/VendorAuthContext';
import VendorLayout from '@/components/VendorLayout';
import { 
  Store, 
  Calendar, 
  Users, 
  DollarSign, 
  Star,
  Clock,
  MapPin,
  Phone,
  Mail,
  Edit,
  Plus,
  BarChart3,
  Settings,
  Package,
  Scissors
} from 'lucide-react';

const VendorDashboardPage = () => {
  const { vendor, logout } = useVendorAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalServices: 0,
    totalAppointments: 0,
    monthlyRevenue: 0
  });

  useEffect(() => {
    // Redirect if not authenticated
    if (!vendor) {
      navigate('/vendor/login');
      return;
    }

    // Mock stats - in real app, fetch from API
    setStats({
      totalProducts: 24,
      totalServices: 12,
      totalAppointments: 156,
      monthlyRevenue: 12500
    });
  }, [vendor, navigate]);

  if (!vendor) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-[#4e342e] text-xl">Loading...</div>
        </div>
      </div>
    );
  }


  return (
    <VendorLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-[#4e342e] mb-2">
            Welcome back, {vendor.firstName}!
          </h1>
          <p className="text-[#6d4c41]">
            Here's what's happening with your business today
          </p>
        </div>
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600">Total Products</p>
                  <p className="text-3xl font-bold text-blue-900">{stats.totalProducts}</p>
                </div>
                <Package className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-purple-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-600">Total Services</p>
                  <p className="text-3xl font-bold text-purple-900">{stats.totalServices}</p>
                </div>
                <Scissors className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600">Total Appointments</p>
                  <p className="text-3xl font-bold text-green-900">{stats.totalAppointments}</p>
                </div>
                <Calendar className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-yellow-50 to-yellow-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-yellow-600">Monthly Revenue</p>
                  <p className="text-3xl font-bold text-yellow-900">${stats.monthlyRevenue}</p>
                </div>
                <DollarSign className="w-8 h-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Business Profile */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl font-serif text-[#4e342e]">
                    Business Profile
                  </CardTitle>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="border-[#4e342e] text-[#4e342e] hover:bg-[#4e342e] hover:text-white"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-semibold text-[#4e342e] mb-3">Basic Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <Store className="w-5 h-5 text-[#6d4c41]" />
                      <div>
                        <p className="text-sm text-[#6d4c41]">Shop Name</p>
                        <p className="font-medium text-[#4e342e]">{vendor.shopName || 'Not set'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail className="w-5 h-5 text-[#6d4c41]" />
                      <div>
                        <p className="text-sm text-[#6d4c41]">Email</p>
                        <p className="font-medium text-[#4e342e]">{vendor.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-[#6d4c41]" />
                      <div>
                        <p className="text-sm text-[#6d4c41]">Phone</p>
                        <p className="font-medium text-[#4e342e]">{vendor.phone || 'Not set'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge 
                        variant={vendor.status === 'ACTIVE' ? 'default' : 'secondary'}
                        className={vendor.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}
                      >
                        {vendor.status}
                      </Badge>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold text-[#4e342e] mb-3">Location</h4>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-[#6d4c41] mt-1" />
                    <div>
                      <p className="text-sm text-[#6d4c41]">Address</p>
                      <p className="font-medium text-[#4e342e]">
                        {vendor.address ? (
                          `${vendor.address}, ${vendor.city}, ${vendor.state} ${vendor.zipCode}`
                        ) : (
                          'Not set'
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {vendor.description && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-semibold text-[#4e342e] mb-3">Description</h4>
                      <p className="text-[#6d4c41]">{vendor.description}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions & Recent Activity */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-xl font-serif text-[#4e342e]">
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start bg-[#4e342e] hover:bg-[#3b2c26] text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Add New Service
                </Button>
                <Button variant="outline" className="w-full justify-start border-[#4e342e] text-[#4e342e] hover:bg-[#4e342e] hover:text-white">
                  <Calendar className="w-4 h-4 mr-2" />
                  View Bookings
                </Button>
                <Button variant="outline" className="w-full justify-start border-[#4e342e] text-[#4e342e] hover:bg-[#4e342e] hover:text-white">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Analytics
                </Button>
                <Button variant="outline" className="w-full justify-start border-[#4e342e] text-[#4e342e] hover:bg-[#4e342e] hover:text-white">
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Button>
              </CardContent>
            </Card>

            {/* Recent Bookings */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-xl font-serif text-[#4e342e]">
                  Recent Bookings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-[#fdf6f0] rounded-lg">
                    <div>
                      <p className="font-medium text-[#4e342e]">Hair Cut & Style</p>
                      <p className="text-sm text-[#6d4c41]">John Doe</p>
                    </div>
                    <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-[#fdf6f0] rounded-lg">
                    <div>
                      <p className="font-medium text-[#4e342e]">Facial Treatment</p>
                      <p className="text-sm text-[#6d4c41]">Jane Smith</p>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Completed</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-[#fdf6f0] rounded-lg">
                    <div>
                      <p className="font-medium text-[#4e342e]">Manicure</p>
                      <p className="text-sm text-[#6d4c41]">Alice Johnson</p>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800">Confirmed</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </VendorLayout>
  );
};

export default VendorDashboardPage;
