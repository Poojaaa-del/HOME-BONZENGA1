import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import DashboardLayout from '@/components/DashboardLayout';
import { 
  Building, 
  MapPin, 
  Phone, 
  Star, 
  Clock, 
  DollarSign, 
  Search,
  ArrowRight,
  Scissors,
  Sparkles,
  Heart
} from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '@/contexts/CartContext';
import { updateQuantity as updateItemQuantity } from '@/utils/cartUtils';

interface SalonService {
  id: string;
  name: string;
  price: number;
  duration: number;
}

interface Salon {
  id: string;
  name: string;
  address: string;
  phone: string;
  rating: number;
  services: SalonService[];
}

interface SelectedService extends SalonService {
  salonId: string;
  salonName: string;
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

const SalonVisitPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { addItem, removeItem, updateQuantity } = useCart();
  const [salons, setSalons] = useState<Salon[]>([]);
  const [selectedServices, setSelectedServices] = useState<SelectedService[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<SelectedProduct[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSalons();
  }, []);

  const fetchSalons = async () => {
    try {
      setLoading(true);
      const mockData = await import('@/mockData/customers.json');
      setSalons(mockData.default.services.salon);
      
      // Mock product data for salon visits
      const mockProducts: Product[] = [
        {
          id: 'salon-prod-1',
          name: 'Professional Hair Serum',
          description: 'Salon-grade hair serum for shine and protection',
          price: 40,
          category: 'hair',
          image: '/api/placeholder/150/150',
          inStock: true
        },
        {
          id: 'salon-prod-2',
          name: 'Luxury Face Mask',
          description: 'Premium face mask used in professional treatments',
          price: 55,
          category: 'face',
          image: '/api/placeholder/150/150',
          inStock: true
        },
        {
          id: 'salon-prod-3',
          name: 'Nail Care Kit',
          description: 'Professional nail care kit for home maintenance',
          price: 30,
          category: 'nail',
          image: '/api/placeholder/150/150',
          inStock: true
        },
        {
          id: 'salon-prod-4',
          name: 'Styling Cream',
          description: 'Professional styling cream for long-lasting hold',
          price: 28,
          category: 'hair',
          image: '/api/placeholder/150/150',
          inStock: false
        }
      ];
      setProducts(mockProducts);
    } catch (error) {
      console.error('Error loading salons:', error);
      toast.error('Failed to load salons');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (service: SalonService, salon: Salon) => {
    const serviceKey = `${salon.id}-${service.id}`;
    const existingService = selectedServices.find(s => `${s.salonId}-${s.id}` === serviceKey);
    
    if (existingService) {
      setSelectedServices(prev => 
        prev.map(s => 
          `${s.salonId}-${s.id}` === serviceKey
            ? { ...s, quantity: s.quantity + 1 }
            : s
        )
      );
    } else {
      setSelectedServices(prev => [...prev, { 
        ...service, 
        salonId: salon.id,
        salonName: salon.name,
        quantity: 1 
      }]);
    }

    // Publish to global cart
    addItem({
      id: serviceKey,
      name: `${service.name}`,
      price: service.price,
      duration: service.duration,
      category: 'salon',
      description: `From ${salon.name}`,
    }, 1);
    toast.success(`${service.name} from ${salon.name} added to cart`);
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

  const removeFromCart = (serviceKey: string) => {
    setSelectedServices(prev => prev.filter(s => `${s.salonId}-${s.id}` !== serviceKey));
    toast.success('Service removed from cart');
  };

  const updateServiceQuantity = (serviceKey: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(serviceKey);
      return;
    }
    // For salon services, we need custom logic since we use composite keys
    setSelectedServices(prev => 
      prev.map(s => 
        `${s.salonId}-${s.id}` === serviceKey
          ? { ...s, quantity }
          : s
      )
    );
  };

  const getTotalPrice = () => {
    const servicesTotal = selectedServices.reduce((total, service) => total + (service.price * service.quantity), 0);
    const productsTotal = selectedProducts.reduce((total, product) => total + (product.price * product.quantity), 0);
    return servicesTotal + productsTotal;
  };

  const getTotalDuration = () => {
    return selectedServices.reduce((total, service) => total + (service.duration * service.quantity), 0);
  };

  const filteredSalons = () => {
    if (!searchTerm) return salons;
    
    return salons.filter(salon =>
      salon.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      salon.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      salon.services.some(service => 
        service.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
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

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <div className="text-[#4e342e] text-xl">Loading salons...</div>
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
            Salon Visits
          </h1>
          <p className="text-lg text-[#6d4c41]">
            Book appointments at verified salons near you
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Salons Section */}
          <div className="lg:col-span-3">
            {/* Search */}
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search salons or services..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Salons List */}
            <div className="space-y-6">
              {filteredSalons().map((salon) => (
                <Card key={salon.id} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-2xl font-serif text-[#4e342e] mb-2">
                          {salon.name}
                        </CardTitle>
                        <div className="flex items-center gap-4 text-[#6d4c41]">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {salon.address}
                          </div>
                          <div className="flex items-center gap-1">
                            <Phone className="w-4 h-4" />
                            {salon.phone}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {renderStars(salon.rating)}
                        <span className="ml-2 text-sm text-[#6d4c41]">
                          {salon.rating}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-4">
                      <h4 className="font-semibold text-[#4e342e] mb-3">Available Services</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {salon.services.map((service) => (
                          <div key={service.id} className="border border-[#fdf6f0] rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <h5 className="font-medium text-[#4e342e]">{service.name}</h5>
                              <Badge variant="secondary" className="bg-[#fdf6f0] text-[#4e342e]">
                                {service.duration} min
                              </Badge>
                            </div>
                            
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-1 text-[#6d4c41]">
                                <DollarSign className="w-4 h-4" />
                                <span className="font-medium">{service.price.toLocaleString()} CDF</span>
                              </div>
                            </div>

                            <Button 
                              size="sm"
                              className="w-full bg-[#4e342e] hover:bg-[#3b2c26] text-white"
                              onClick={() => addToCart(service, salon)}
                            >
                              Add to Cart
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredSalons().length === 0 && (
              <div className="text-center py-12">
                <Building className="w-16 h-16 text-[#6d4c41] mx-auto mb-4" />
                <p className="text-xl font-semibold text-[#4e342e] mb-2">No salons found</p>
                <p className="text-[#6d4c41]">Try adjusting your search criteria</p>
              </div>
            )}

            {/* Products/Extras Section */}
            <div className="mt-12">
              <div className="mb-6">
                <h2 className="text-2xl font-serif font-bold text-[#4e342e] mb-2">
                  Add Extras (Optional)
                </h2>
                <p className="text-[#6d4c41]">
                  Enhance your salon visit with premium products and extras
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map((product) => (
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

              {products.length === 0 && (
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
            <Card className="border-0 shadow-lg sticky top-8">
              <CardHeader>
                <CardTitle className="text-xl font-serif text-[#4e342e]">
                  Selected Services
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
                        {selectedServices.map((service) => {
                          const serviceKey = `${service.salonId}-${service.id}`;
                          return (
                            <div key={serviceKey} className="border-b border-[#fdf6f0] pb-4 mb-4">
                              <div className="flex items-center justify-between mb-2">
                                <h5 className="font-medium text-[#4e342e] text-sm">{service.name}</h5>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeFromCart(serviceKey)}
                                  className="text-red-500 hover:text-red-600"
                                >
                                  ×
                                </Button>
                              </div>
                              
                              <p className="text-xs text-[#6d4c41] mb-2">{service.salonName}</p>
                              
                              <div className="flex items-center justify-between text-sm text-[#6d4c41] mb-2">
                                <span>{service.price.toLocaleString()} CDF</span>
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => updateServiceQuantity(serviceKey, service.quantity - 1)}
                                    className="w-6 h-6 p-0"
                                  >
                                    -
                                  </Button>
                                  <span className="w-8 text-center">{service.quantity}</span>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => updateServiceQuantity(serviceKey, service.quantity + 1)}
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
                          );
                        })}
                      </div>
                    )}

                    {/* Products Section */}
                    {selectedProducts.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-[#4e342e] mb-3">Extras</h4>
                        {selectedProducts.map((product) => (
                          <div key={product.id} className="border-b border-[#fdf6f0] pb-4 mb-4">
                            <div className="flex items-center justify-between mb-2">
                              <h5 className="font-medium text-[#4e342e] text-sm">{product.name}</h5>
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
                      className="w-full bg-[#4e342e] hover:bg-[#3b2c26] text-white mt-4"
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

export default SalonVisitPage;