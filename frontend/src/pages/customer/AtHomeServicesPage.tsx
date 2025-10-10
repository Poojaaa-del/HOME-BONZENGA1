import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import DashboardLayout from '@/components/DashboardLayout';
import { 
  Home, 
  Scissors, 
  Sparkles, 
  Heart, 
  Clock, 
  DollarSign, 
  Search,
  ArrowRight,
  Star,
  MapPin,
  Phone
} from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '@/contexts/CartContext';
import { updateQuantity as updateItemQuantity } from '@/utils/cartUtils';

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  category: string;
}

interface SelectedService extends Service {
  quantity: number;
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
  inStock: boolean;
}

interface SelectedProduct extends Product {
  quantity: number;
}

const AtHomeServicesPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { addItem, removeItem, updateQuantity } = useCart();
  const [services, setServices] = useState<{ [key: string]: Service[] }>({});
  const [selectedServices, setSelectedServices] = useState<SelectedService[]>([]);
  const [products, setProducts] = useState<{ [key: string]: Product[] }>({});
  const [selectedProducts, setSelectedProducts] = useState<SelectedProduct[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const mockData = await import('@/mockData/customers.json');
      setServices(mockData.default.services.atHome);
      
      // Mock product data - in real app, this would come from API
      const mockProducts = {
        hair: [
          {
            id: 'prod-1',
            name: 'Premium Hair Shampoo',
            description: 'Professional grade shampoo for all hair types',
            price: 25,
            category: 'hair',
            image: '/api/placeholder/150/150',
            inStock: true
          },
          {
            id: 'prod-2',
            name: 'Hair Conditioning Mask',
            description: 'Deep conditioning treatment for damaged hair',
            price: 35,
            category: 'hair',
            image: '/api/placeholder/150/150',
            inStock: true
          }
        ],
        face: [
          {
            id: 'prod-3',
            name: 'Anti-Aging Face Cream',
            description: 'Luxury face cream with anti-aging properties',
            price: 45,
            category: 'face',
            image: '/api/placeholder/150/150',
            inStock: true
          },
          {
            id: 'prod-4',
            name: 'Vitamin C Serum',
            description: 'Brightening serum with vitamin C',
            price: 30,
            category: 'face',
            image: '/api/placeholder/150/150',
            inStock: true
          }
        ],
        extras: [
          {
            id: 'prod-5',
            name: 'Nail Art Kit',
            description: 'Complete nail art kit with tools and colors',
            price: 35,
            category: 'extras',
            image: '/api/placeholder/150/150',
            inStock: false
          }
        ]
      };
      setProducts(mockProducts);
    } catch (error) {
      console.error('Error loading services:', error);
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { key: 'all', label: 'All Services', icon: Home },
    { key: 'hair', label: 'Hair Styling', icon: Scissors },
    { key: 'face', label: 'Facial Treatment', icon: Sparkles },
    { key: 'extras', label: 'Nail Care', icon: Heart }
  ];

  const addToCart = (service: Service) => {
    // Update local selection UI
    const existingService = selectedServices.find(s => s.id === service.id);
    if (existingService) {
      setSelectedServices(prev => 
        prev.map(s => 
          s.id === service.id 
            ? { ...s, quantity: s.quantity + 1 }
            : s
        )
      );
    } else {
      setSelectedServices(prev => [...prev, { ...service, quantity: 1 }]);
    }
    // Publish to global cart
    addItem({
      id: service.id,
      name: service.name,
      description: service.description,
      price: service.price,
      duration: service.duration,
      category: service.category,
    }, 1);
    toast.success(`${service.name} added to cart`);
  };

  const removeFromCart = (serviceId: string) => {
    setSelectedServices(prev => prev.filter(s => s.id !== serviceId));
    toast.success('Service removed from cart');
  };

  const updateServiceQuantity = (serviceId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(serviceId);
      return;
    }
    updateItemQuantity(selectedServices, setSelectedServices, serviceId, quantity);
  };

  const addProduct = (product: Product) => {
    const existingProduct = selectedProducts.find(p => p.id === product.id);
    if (existingProduct) {
      setSelectedProducts(prev => 
        prev.map(p => 
          p.id === product.id 
            ? { ...p, quantity: p.quantity + 1 }
            : p
        )
      );
      // Update cart as well
      addItem({
        id: `product-${product.id}`,
        name: product.name,
        description: product.description,
        price: product.price,
        category: 'product'
      }, 1);
    } else {
      setSelectedProducts(prev => [...prev, { ...product, quantity: 1 }]);
      // Add to cart
      addItem({
        id: `product-${product.id}`,
        name: product.name,
        description: product.description,
        price: product.price,
        category: 'product'
      }, 1);
    }
    toast.success(`${product.name} added to extras`);
  };

  const removeProduct = (productId: string) => {
    setSelectedProducts(prev => prev.filter(p => p.id !== productId));
    // Remove from cart as well
    removeItem(`product-${productId}`);
    toast.success('Product removed from extras');
  };

  const updateProductQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeProduct(productId);
      return;
    }
    updateItemQuantity(selectedProducts, setSelectedProducts, productId, quantity);
    // Update cart quantity as well
    updateQuantity(`product-${productId}`, quantity);
  };

  const getTotalPrice = () => {
    const servicesTotal = selectedServices.reduce((total, service) => total + (service.price * service.quantity), 0);
    const productsTotal = selectedProducts.reduce((total, product) => total + (product.price * product.quantity), 0);
    return servicesTotal + productsTotal;
  };

  const getTotalDuration = () => {
    return selectedServices.reduce((total, service) => total + (service.duration * service.quantity), 0);
  };

  const filteredServices = () => {
    let allServices: Service[] = [];
    
    if (selectedCategory === 'all') {
      allServices = Object.values(services).flat();
    } else {
      allServices = services[selectedCategory] || [];
    }

    if (searchTerm) {
      allServices = allServices.filter(service =>
        service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return allServices;
  };

  const filteredProducts = () => {
    let allProducts: Product[] = [];
    
    if (selectedCategory === 'all') {
      allProducts = Object.values(products).flat();
    } else {
      allProducts = products[selectedCategory] || [];
    }

    if (searchTerm) {
      allProducts = allProducts.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return allProducts;
  };

  const proceedToBooking = () => {
    if (selectedServices.length === 0) {
      toast.error('Please select at least one service');
      return;
    }
    
    // Store selected services and products in session storage for the booking flow
    sessionStorage.setItem('selectedServices', JSON.stringify(selectedServices));
    sessionStorage.setItem('selectedProducts', JSON.stringify(selectedProducts));
    navigate('/customer/booking-confirmation');
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <div className="text-[#4e342e] text-xl">Loading services...</div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-[#4e342e] mb-4">
            At-Home Beauty Services
          </h1>
          <p className="text-lg text-[#6d4c41]">
            Professional beauty services delivered to your doorstep
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Services Section */}
          <div className="lg:col-span-3">
            {/* Search and Filter */}
            <div className="mb-6">
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-grow">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search services..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Category Filter */}
              <div className="flex flex-wrap gap-2 mb-6">
                {categories.map((category) => {
                  const Icon = category.icon;
                  return (
                    <Button
                      key={category.key}
                      variant={selectedCategory === category.key ? "default" : "outline"}
                      className={`flex items-center gap-2 ${
                        selectedCategory === category.key
                          ? "bg-[#4e342e] text-white"
                          : "border-[#4e342e] text-[#4e342e] hover:bg-[#4e342e] hover:text-white"
                      }`}
                      onClick={() => setSelectedCategory(category.key)}
                    >
                      <Icon className="w-4 h-4" />
                      {category.label}
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* Services Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredServices().map((service) => (
                <Card key={service.id} className="border border-[#f8d7da]/30 bg-gradient-to-br from-white to-[#fdf6f0] shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] rounded-2xl overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-[#fdf6f0] to-[#f8e8e0] border-b border-[#f8d7da]/20">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xl font-serif text-[#4e342e]">
                        {service.name}
                      </CardTitle>
                      <Badge variant="secondary" className="bg-[#4e342e] text-white border-0 shadow-sm">
                        {service.category}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    <p className="text-[#6d4c41] mb-6 leading-relaxed">{service.description}</p>
                    
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-6 text-sm text-[#6d4c41]">
                        <div className="flex items-center gap-2 bg-[#f8d7da]/20 px-3 py-1 rounded-full">
                          <Clock className="w-4 h-4" />
                          {service.duration} min
                        </div>
                        <div className="flex items-center gap-2 bg-[#f8d7da]/20 px-3 py-1 rounded-full">
                          <DollarSign className="w-4 h-4" />
                          {service.price.toLocaleString()} CDF
                        </div>
                      </div>
                    </div>

                    <Button 
                      className="w-full bg-gradient-to-r from-[#4e342e] to-[#6d4c41] hover:from-[#3b2c26] hover:to-[#5a3520] text-white py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                      onClick={() => addToCart(service)}
                    >
                      Add to Cart
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredServices().length === 0 && (
              <div className="text-center py-12">
                <Home className="w-16 h-16 text-[#6d4c41] mx-auto mb-4" />
                <p className="text-xl font-semibold text-[#4e342e] mb-2">No services found</p>
                <p className="text-[#6d4c41]">Try adjusting your search or filter criteria</p>
              </div>
            )}

            {/* Products/Extras Section */}
            <div className="mt-12">
              <div className="mb-6">
                <h2 className="text-2xl font-serif font-bold text-[#4e342e] mb-2">
                  Add Extras (Optional)
                </h2>
                <p className="text-[#6d4c41]">
                  Enhance your service with premium products and extras
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProducts().map((product) => (
                  <Card key={product.id} className="border border-[#f8d7da]/30 bg-gradient-to-br from-white to-[#fdf6f0] shadow-md hover:shadow-lg transition-all duration-300 rounded-xl overflow-hidden">
                    <CardContent className="p-4">
                      {product.image && (
                        <div className="w-full h-32 bg-[#f8d7da]/20 rounded-lg mb-3 flex items-center justify-center">
                          <img 
                            src={product.image} 
                            alt={product.name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        </div>
                      )}
                      
                      <h3 className="font-semibold text-[#4e342e] mb-2">{product.name}</h3>
                      <p className="text-sm text-[#6d4c41] mb-3 line-clamp-2">{product.description}</p>
                      
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-semibold text-[#4e342e]">
                          {product.price.toLocaleString()} CDF
                        </span>
                        <Badge 
                          variant={product.inStock ? "default" : "secondary"}
                          className={product.inStock ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}
                        >
                          {product.inStock ? "In Stock" : "Out of Stock"}
                        </Badge>
                      </div>

                      <Button 
                        className="w-full bg-gradient-to-r from-[#4e342e] to-[#6d4c41] hover:from-[#3b2c26] hover:to-[#5a3520] text-white rounded-lg"
                        onClick={() => addProduct(product)}
                        disabled={!product.inStock}
                        size="sm"
                      >
                        {product.inStock ? "Add Extra" : "Out of Stock"}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredProducts().length === 0 && (
                <div className="text-center py-8">
                  <Sparkles className="w-12 h-12 text-[#6d4c41] mx-auto mb-3" />
                  <p className="text-lg font-medium text-[#4e342e] mb-1">No products available</p>
                  <p className="text-[#6d4c41]">Check back later for new products</p>
                </div>
              )}
            </div>
          </div>

          {/* Cart Sidebar */}
          <div className="lg:col-span-1">
            <Card className="border border-[#f8d7da]/30 bg-gradient-to-br from-white to-[#fdf6f0] shadow-lg sticky top-8 rounded-2xl overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-[#fdf6f0] to-[#f8e8e0] border-b border-[#f8d7da]/20">
                <CardTitle className="text-xl font-serif text-[#4e342e]">
                  Booking Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedServices.length === 0 && selectedProducts.length === 0 ? (
                  <p className="text-[#6d4c41] text-center py-4">
                    No items selected
                  </p>
                ) : (
                  <div className="space-y-4">
                    {/* Services Section */}
                    {selectedServices.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-[#4e342e] mb-3">Services</h4>
                        {selectedServices.map((service) => (
                          <div key={service.id} className="border-b border-[#fdf6f0] pb-4 mb-4">
                            <div className="flex items-center justify-between mb-2">
                              <h5 className="font-medium text-[#4e342e]">{service.name}</h5>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeFromCart(service.id)}
                                className="text-red-500 hover:text-red-600"
                              >
                                ×
                              </Button>
                            </div>
                            
                            <div className="flex items-center justify-between text-sm text-[#6d4c41] mb-2">
                              <span>{service.price.toLocaleString()} CDF</span>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => updateServiceQuantity(service.id, service.quantity - 1)}
                                  className="w-6 h-6 p-0"
                                >
                                  -
                                </Button>
                                <span className="w-8 text-center">{service.quantity}</span>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => updateServiceQuantity(service.id, service.quantity + 1)}
                                  className="w-6 h-6 p-0"
                                >
                                  +
                                </Button>
                              </div>
                            </div>
                            
                            <div className="text-sm font-medium text-[#4e342e]">
                              Total: {(service.price * service.quantity).toLocaleString()} CDF
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Products Section */}
                    {selectedProducts.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-[#4e342e] mb-3">Extras</h4>
                        {selectedProducts.map((product) => (
                          <div key={product.id} className="border-b border-[#fdf6f0] pb-4 mb-4">
                            <div className="flex items-center justify-between mb-2">
                              <h5 className="font-medium text-[#4e342e]">{product.name}</h5>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeProduct(product.id)}
                                className="text-red-500 hover:text-red-600"
                              >
                                ×
                              </Button>
                            </div>
                            
                            <div className="flex items-center justify-between text-sm text-[#6d4c41] mb-2">
                              <span>{product.price.toLocaleString()} CDF</span>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => updateProductQuantity(product.id, product.quantity - 1)}
                                  className="w-6 h-6 p-0"
                                >
                                  -
                                </Button>
                                <span className="w-8 text-center">{product.quantity}</span>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => updateProductQuantity(product.id, product.quantity + 1)}
                                  className="w-6 h-6 p-0"
                                >
                                  +
                                </Button>
                              </div>
                            </div>
                            
                            <div className="text-sm font-medium text-[#4e342e]">
                              Total: {(product.price * product.quantity).toLocaleString()} CDF
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <Separator />

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-[#6d4c41]">Total Duration:</span>
                        <span className="font-medium text-[#4e342e]">{getTotalDuration()} min</span>
                      </div>
                      <div className="flex justify-between text-lg font-semibold">
                        <span className="text-[#4e342e]">Total Price:</span>
                        <span className="text-[#4e342e]">{getTotalPrice().toLocaleString()} CDF</span>
                      </div>
                    </div>

                    <Button 
                      className="w-full bg-gradient-to-r from-[#4e342e] to-[#6d4c41] hover:from-[#3b2c26] hover:to-[#5a3520] text-white mt-4 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                      onClick={proceedToBooking}
                    >
                      Proceed to Booking
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AtHomeServicesPage;
