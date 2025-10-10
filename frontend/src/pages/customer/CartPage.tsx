import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import DashboardLayout from '@/components/DashboardLayout';
import { useCart } from '@/contexts/CartContext';
import { 
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  Package,
  Scissors,
  Home,
  Building
} from 'lucide-react';
import { toast } from 'sonner';

const CartPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { items: cartItems, totalItems, totalPrice, removeItem, clearCart, updateQuantity } = useCart();

  const handleQuantityUpdate = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(itemId);
      toast.success('Item removed from cart');
    } else {
      updateQuantity(itemId, newQuantity);
    }
  };

  const handleItemClick = (item: any) => {
    const isProduct = item.category === 'product';
    if (isProduct) {
      // Navigate to service pages where products are shown
      navigate('/customer/at-home-services');
    } else if (item.category === 'salon') {
      navigate('/customer/salon-visit');
    } else {
      navigate('/customer/at-home-services');
    }
  };

  const handleProceedToBooking = () => {
    if (cartItems.length === 0) {
      toast.error('Your cart is empty. Add some services first!');
      return;
    }

    // Separate services and products
    const services = cartItems.filter(item => item.category !== 'product');
    const products = cartItems.filter(item => item.category === 'product');

    if (services.length === 0) {
      toast.error('Please add at least one service to proceed with booking');
      return;
    }

    // Store in session storage for booking flow
    const selectedServices = services.map(service => ({
      id: service.id,
      name: service.name,
      price: service.price,
      duration: service.duration || 60,
      category: service.category,
      quantity: service.quantity,
      salonId: service.category === 'salon' ? service.id.split('-')[0] : undefined,
      salonName: service.description?.includes('From ') ? service.description.replace('From ', '') : undefined
    }));

    const selectedProducts = products.map(product => ({
      id: product.id.replace('product-', ''),
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      quantity: product.quantity,
      inStock: true
    }));

    sessionStorage.setItem('selectedServices', JSON.stringify(selectedServices));
    sessionStorage.setItem('selectedProducts', JSON.stringify(selectedProducts));
    
    navigate('/customer/booking-confirmation');
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'product':
        return Package;
      case 'salon':
        return Building;
      case 'hair':
        return Scissors;
      default:
        return Home;
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'product':
        return 'Extra Product';
      case 'salon':
        return 'Salon Service';
      case 'hair':
        return 'Hair Service';
      case 'face':
        return 'Facial Service';
      case 'extras':
        return 'Extra Service';
      default:
        return 'Service';
    }
  };

  if (cartItems.length === 0) {
    return (
      <DashboardLayout>
        <div className="container mx-auto py-8 px-4">
          <div className="mb-8">
            <h1 className="text-3xl font-serif font-bold text-[#4e342e] mb-4">
              Your Cart
            </h1>
            <p className="text-lg text-[#6d4c41]">
              Manage your selected services and extras
            </p>
          </div>

          <Card className="border border-[#f8d7da]/30 bg-gradient-to-br from-white to-[#fdf6f0] shadow-lg rounded-2xl">
            <CardContent className="p-12 text-center">
              <ShoppingCart className="w-16 h-16 text-[#6d4c41] mx-auto mb-6" />
              <h2 className="text-2xl font-serif font-bold text-[#4e342e] mb-4">
                Your cart is empty
              </h2>
              <p className="text-[#6d4c41] mb-8">
                Start by adding some services to your cart
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  className="bg-[#4e342e] hover:bg-[#3b2c26] text-white"
                  onClick={() => navigate('/customer/at-home-services')}
                >
                  <Home className="w-4 h-4 mr-2" />
                  Browse At-Home Services
                </Button>
                <Button 
                  variant="outline"
                  className="border-[#4e342e] text-[#4e342e] hover:bg-[#4e342e] hover:text-white"
                  onClick={() => navigate('/customer/salon-visit')}
                >
                  <Building className="w-4 h-4 mr-2" />
                  Find Salon Services
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-[#4e342e] mb-4">
            Your Cart
          </h1>
          <p className="text-lg text-[#6d4c41]">
            {totalItems} item{totalItems !== 1 ? 's' : ''} • {totalPrice.toLocaleString()} CDF
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <Card className="border border-[#f8d7da]/30 bg-gradient-to-br from-white to-[#fdf6f0] shadow-lg rounded-2xl">
              <CardHeader className="bg-gradient-to-r from-[#fdf6f0] to-[#f8e8e0] border-b border-[#f8d7da]/20">
                <CardTitle className="text-xl font-serif text-[#4e342e]">
                  Cart Items
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {cartItems.map((item) => {
                    const isProduct = item.category === 'product';
                    const CategoryIcon = getCategoryIcon(item.category);
                    
                    return (
                      <div key={item.id} className="border border-[#f8d7da]/30 rounded-xl p-4 hover:shadow-md transition-all duration-300">
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0">
                            <div className="w-12 h-12 bg-[#f8d7da]/20 rounded-lg flex items-center justify-center">
                              <CategoryIcon className="w-6 h-6 text-[#4e342e]" />
                            </div>
                          </div>
                          
                          <div className="flex-grow min-w-0">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <h3 className="font-semibold text-[#4e342e] cursor-pointer hover:text-[#3b2c26] transition-colors" onClick={() => handleItemClick(item)}>
                                    {item.name}
                                  </h3>
                                  <Badge variant="outline" className="text-xs bg-[#f8d7da]/20 text-[#4e342e] border-[#4e342e]/20">
                                    {getCategoryLabel(item.category)}
                                  </Badge>
                                </div>
                                {item.description && (
                                  <p className="text-sm text-[#6d4c41] mb-2">{item.description}</p>
                                )}
                                {item.duration && (
                                  <p className="text-xs text-[#6d4c41]">Duration: {item.duration} minutes</p>
                                )}
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeItem(item.id)}
                                className="text-red-500 hover:text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="w-8 h-8 p-0"
                                  onClick={() => handleQuantityUpdate(item.id, item.quantity - 1)}
                                >
                                  <Minus className="w-3 h-3" />
                                </Button>
                                <span className="w-12 text-center font-medium text-[#4e342e]">{item.quantity}</span>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="w-8 h-8 p-0"
                                  onClick={() => handleQuantityUpdate(item.id, item.quantity + 1)}
                                >
                                  <Plus className="w-3 h-3" />
                                </Button>
                              </div>
                              <div className="text-right">
                                <p className="text-lg font-semibold text-[#4e342e]">
                                  {(item.price * item.quantity).toLocaleString()} CDF
                                </p>
                                <p className="text-xs text-[#6d4c41]">
                                  {item.price.toLocaleString()} CDF each
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Cart Summary */}
          <div className="lg:col-span-1">
            <Card className="border border-[#f8d7da]/30 bg-gradient-to-br from-white to-[#fdf6f0] shadow-lg sticky top-8 rounded-2xl">
              <CardHeader className="bg-gradient-to-r from-[#fdf6f0] to-[#f8e8e0] border-b border-[#f8d7da]/20">
                <CardTitle className="text-xl font-serif text-[#4e342e]">
                  Order Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#6d4c41]">Items ({totalItems}):</span>
                    <span className="font-medium text-[#4e342e]">{totalPrice.toLocaleString()} CDF</span>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex justify-between text-lg font-semibold">
                    <span className="text-[#4e342e]">Total:</span>
                    <span className="text-[#4e342e]">{totalPrice.toLocaleString()} CDF</span>
                  </div>

                  <div className="space-y-3 pt-4">
                    <Button 
                      className="w-full bg-[#4e342e] hover:bg-[#3b2c26] text-white py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                      onClick={handleProceedToBooking}
                    >
                      Proceed to Booking
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                    
                    <Button 
                      variant="outline"
                      className="w-full border-[#4e342e] text-[#4e342e] hover:bg-[#4e342e] hover:text-white"
                      onClick={() => navigate('/customer/at-home-services')}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add More Services
                    </Button>
                    
                    <Button 
                      variant="outline"
                      className="w-full border-red-300 text-red-600 hover:bg-red-50"
                      onClick={() => {
                        clearCart();
                        toast.success('Cart cleared');
                      }}
                    >
                      Clear Cart
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CartPage;

