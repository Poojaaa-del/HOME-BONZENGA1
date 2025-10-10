import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import DashboardLayout from '@/components/DashboardLayout';
import { 
  Plus,
  Edit,
  Trash2,
  Package,
  DollarSign,
  Eye,
  EyeOff,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import { toast } from 'sonner';

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  image?: string;
  isActive: boolean;
}

interface ProductForm {
  name: string;
  category: string;
  price: string;
  stock: string;
  description: string;
  image: string;
}

const ProductsManagementPage = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>({
    name: '',
    category: '',
    price: '',
    stock: '',
    description: '',
    image: ''
  });

  const categories = [
    { value: 'hair', label: 'Hair Care Products' },
    { value: 'face', label: 'Facial Care Products' },
    { value: 'nail', label: 'Nail Care Products' },
    { value: 'body', label: 'Body Care Products' },
    { value: 'tools', label: 'Beauty Tools & Accessories' },
    { value: 'kits', label: 'Beauty Kits & Sets' }
  ];

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      // Mock data for now - in real app, this would come from API
      const mockProducts: Product[] = [
        {
          id: '1',
          name: 'Premium Hair Shampoo',
          category: 'hair',
          price: 25,
          stock: 50,
          description: 'Professional grade shampoo for all hair types',
          image: '/api/placeholder/150/150',
          isActive: true
        },
        {
          id: '2',
          name: 'Anti-Aging Face Cream',
          category: 'face',
          price: 45,
          stock: 30,
          description: 'Luxury face cream with anti-aging properties',
          image: '/api/placeholder/150/150',
          isActive: true
        },
        {
          id: '3',
          name: 'Nail Art Kit',
          category: 'nail',
          price: 35,
          stock: 0,
          description: 'Complete nail art kit with tools and colors',
          image: '/api/placeholder/150/150',
          isActive: false
        }
      ];
      setProducts(mockProducts);
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof ProductForm, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setForm({
      name: '',
      category: '',
      price: '',
      stock: '',
      description: '',
      image: ''
    });
    setEditingProduct(null);
  };

  const handleAddProduct = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setForm({
      name: product.name,
      category: product.category,
      price: product.price.toString(),
      stock: product.stock.toString(),
      description: product.description,
      image: product.image || ''
    });
    setEditingProduct(product);
    setIsDialogOpen(true);
  };

  const handleSaveProduct = () => {
    if (!form.name || !form.category || !form.price || !form.stock) {
      toast.error('Please fill in all required fields');
      return;
    }

    const productData = {
      name: form.name,
      category: form.category,
      price: parseFloat(form.price),
      stock: parseInt(form.stock),
      description: form.description,
      image: form.image || '/api/placeholder/150/150',
      isActive: true
    };

    if (editingProduct) {
      // Update existing product
      setProducts(prev => prev.map(p => 
        p.id === editingProduct.id 
          ? { ...p, ...productData }
          : p
      ));
      toast.success('Product updated successfully');
    } else {
      // Add new product
      const newProduct: Product = {
        id: Date.now().toString(),
        ...productData
      };
      setProducts(prev => [...prev, newProduct]);
      toast.success('Product added successfully');
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleDeleteProduct = (productId: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setProducts(prev => prev.filter(p => p.id !== productId));
      toast.success('Product deleted successfully');
    }
  };

  const handleToggleProduct = (productId: string) => {
    setProducts(prev => prev.map(p => 
      p.id === productId 
        ? { ...p, isActive: !p.isActive }
        : p
    ));
    toast.success('Product status updated');
  };

  const getCategoryLabel = (category: string) => {
    return categories.find(c => c.value === category)?.label || category;
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <div className="text-[#4e342e] text-xl">Loading products...</div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-serif font-bold text-[#4e342e] mb-4">
                Product Management
              </h1>
              <p className="text-lg text-[#6d4c41]">
                Manage your product catalog and inventory
              </p>
            </div>
            <Button 
              onClick={handleAddProduct}
              className="bg-[#4e342e] hover:bg-[#3b2c26] text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <Card key={product.id} className="border border-[#f8d7da]/30 bg-gradient-to-br from-white to-[#fdf6f0] shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-[#fdf6f0] to-[#f8e8e0] border-b border-[#f8d7da]/20">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl font-serif text-[#4e342e]">
                    {product.name}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant={product.isActive ? "default" : "secondary"} className={product.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}>
                      {product.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {product.image && (
                  <div className="w-full h-32 bg-[#f8d7da]/20 rounded-lg mb-4 flex items-center justify-center">
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>
                )}
                
                <p className="text-[#6d4c41] mb-4 leading-relaxed line-clamp-2">{product.description}</p>
                
                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[#6d4c41]">Category:</span>
                    <Badge variant="outline" className="border-[#4e342e] text-[#4e342e]">
                      {getCategoryLabel(product.category)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[#6d4c41]">Price:</span>
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4 text-[#4e342e]" />
                      <span className="font-semibold text-[#4e342e]">{product.price.toLocaleString()} CDF</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[#6d4c41]">Stock:</span>
                    <div className="flex items-center gap-1">
                      <Package className="w-4 h-4 text-[#4e342e]" />
                      <span className={`font-semibold ${product.stock === 0 ? 'text-red-600' : 'text-[#4e342e]'}`}>
                        {product.stock} units
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditProduct(product)}
                    className="flex-1 border-[#4e342e] text-[#4e342e] hover:bg-[#4e342e] hover:text-white"
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                  <Button 
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleProduct(product.id)}
                    className="border-[#4e342e] text-[#4e342e] hover:bg-[#4e342e] hover:text-white"
                  >
                    {product.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                  <Button 
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteProduct(product.id)}
                    className="border-red-300 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {products.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-[#6d4c41] mx-auto mb-4" />
            <p className="text-xl font-semibold text-[#4e342e] mb-2">No products found</p>
            <p className="text-[#6d4c41] mb-4">Start by adding your first product to the catalog</p>
            <Button 
              onClick={handleAddProduct}
              className="bg-[#4e342e] hover:bg-[#3b2c26] text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Product
            </Button>
          </div>
        )}

        {/* Add/Edit Product Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl font-serif text-[#4e342e]">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-[#4e342e] font-medium">Product Name *</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="Enter product name"
                  className="border-[#4e342e] text-[#4e342e]"
                />
              </div>

              <div>
                <Label htmlFor="category" className="text-[#4e342e] font-medium">Category *</Label>
                <Select value={form.category} onValueChange={(value) => handleInputChange('category', value)}>
                  <SelectTrigger className="border-[#4e342e] text-[#4e342e]">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price" className="text-[#4e342e] font-medium">Price (CDF) *</Label>
                  <Input
                    id="price"
                    type="number"
                    value={form.price}
                    onChange={(e) => handleInputChange('price', e.target.value)}
                    placeholder="0"
                    className="border-[#4e342e] text-[#4e342e]"
                  />
                </div>
                <div>
                  <Label htmlFor="stock" className="text-[#4e342e] font-medium">Stock *</Label>
                  <Input
                    id="stock"
                    type="number"
                    value={form.stock}
                    onChange={(e) => handleInputChange('stock', e.target.value)}
                    placeholder="0"
                    className="border-[#4e342e] text-[#4e342e]"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="description" className="text-[#4e342e] font-medium">Description</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Enter product description"
                  className="border-[#4e342e] text-[#4e342e]"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="image" className="text-[#4e342e] font-medium">Image URL</Label>
                <Input
                  id="image"
                  value={form.image}
                  onChange={(e) => handleInputChange('image', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="border-[#4e342e] text-[#4e342e]"
                />
                <p className="text-xs text-[#6d4c41] mt-1">
                  Leave empty to use default placeholder image
                </p>
              </div>

              <div className="flex items-center gap-3 pt-4">
                <Button 
                  onClick={handleSaveProduct}
                  className="flex-1 bg-[#4e342e] hover:bg-[#3b2c26] text-white"
                >
                  {editingProduct ? 'Update Product' : 'Add Product'}
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  className="border-[#4e342e] text-[#4e342e] hover:bg-[#4e342e] hover:text-white"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default ProductsManagementPage;

