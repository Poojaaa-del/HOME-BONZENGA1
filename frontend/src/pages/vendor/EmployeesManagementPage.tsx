import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Eye, Edit, Trash2, Plus, Loader2 } from 'lucide-react';
import { EmployeeProvider, useEmployees } from '@/contexts/EmployeeContext';
import { EmployeeFormData } from '@/types/employee';
import { useAuth } from '@/contexts/AuthContext';

const EmployeesManagementContent = () => {
  const { user } = useAuth();
  const { employees, loading, createEmployee, updateEmployee, deleteEmployee } = useEmployees();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<string | null>(null);
  const [formData, setFormData] = useState<EmployeeFormData>({
    name: '',
    role: '',
    email: '',
    status: 'Active'
  });

  const handleInputChange = (field: keyof EmployeeFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    if (!formData.name || !formData.role || !formData.email) {
      return;
    }

    const success = editingEmployee 
      ? await updateEmployee({ id: editingEmployee, ...formData })
      : await createEmployee(formData);
    
    if (success) {
      resetForm();
    }
  };

  const handleEdit = (employeeId: string) => {
    const employee = employees.find(emp => emp.id === employeeId);
    if (employee) {
      setFormData({
        name: employee.name,
        role: employee.role,
        email: employee.email,
        status: employee.status,
        phone: employee.phone,
        department: employee.department
      });
      setEditingEmployee(employeeId);
      setIsModalOpen(true);
    }
  };

  const handleDelete = async (employeeId: string) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      await deleteEmployee(employeeId);
    }
  };

  const handleViewDetails = (employeeId: string) => {
    const employee = employees.find(emp => emp.id === employeeId);
    if (employee) {
      // Create a detailed view of the employee
      const details = `
Employee Details:
Name: ${employee.name}
Role: ${employee.role}
Email: ${employee.email}
Phone: ${employee.phone || 'Not provided'}
Department: ${employee.department || 'Not specified'}
Status: ${employee.status}
Hire Date: ${employee.hireDate || 'Not provided'}
Salary: ${employee.salary ? `$${employee.salary.toLocaleString()}` : 'Not provided'}
      `.trim();
      
      alert(details);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      role: '',
      email: '',
      status: 'Active'
    });
    setEditingEmployee(null);
    setIsModalOpen(false);
  };

  const handleCancel = () => {
    resetForm();
  };


  return (
    <DashboardLayout>
      <div className="container mx-auto py-8 px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Employees Management</h1>
          <Button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Employee
          </Button>
        </div>
        
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin" />
            <span className="ml-2">Loading employees...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {employees.map((employee) => (
              <div 
                key={employee.id}
                className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
              >
                <div className="mb-3">
                  <h3 className="font-semibold text-gray-900 text-lg">{employee.name}</h3>
                  <p className="text-gray-600 text-sm">{employee.role}</p>
                  <p className="text-gray-500 text-xs mt-1">{employee.email}</p>
                  {employee.phone && (
                    <p className="text-gray-500 text-xs mt-1">{employee.phone}</p>
                  )}
                </div>
                
                <div className="mb-4">
                  <Badge 
                    variant={employee.status === 'Active' ? 'default' : 'secondary'}
                    className={
                      employee.status === 'Active' 
                        ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                        : 'bg-red-100 text-red-800 hover:bg-red-200'
                    }
                  >
                    {employee.status}
                  </Badge>
                </div>
                
                <div className="flex justify-between">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="flex-1 mr-1"
                    title="View Details"
                    onClick={() => handleViewDetails(employee.id)}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="flex-1 mx-1"
                    onClick={() => handleEdit(employee.id)}
                    title="Edit Employee"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="flex-1 ml-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() => handleDelete(employee.id)}
                    title="Delete Employee"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {!loading && employees.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No employees found</p>
            <p className="text-gray-400 text-sm mt-2">Add your first employee to get started</p>
          </div>
        )}
      </div>

      {/* Add/Edit Employee Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {editingEmployee ? 'Edit Employee' : 'Add New Employee'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Enter employee name"
                required
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="role">Role *</Label>
              <Input
                id="role"
                value={formData.role}
                onChange={(e) => handleInputChange('role', e.target.value)}
                placeholder="Enter employee role"
                required
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="Enter employee email"
                required
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={formData.phone || ''}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="Enter phone number"
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                value={formData.department || ''}
                onChange={(e) => handleInputChange('department', e.target.value)}
                placeholder="Enter department"
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value as 'Active' | 'Inactive')}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={handleCancel} disabled={loading}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={loading || !formData.name || !formData.role || !formData.email}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                editingEmployee ? 'Update Employee' : 'Save Employee'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

const EmployeesManagementPage = () => {
  const { user } = useAuth();
  
  if (!user) {
    return <div>Please log in to access this page.</div>;
  }

  return (
    <EmployeeProvider vendorId={user.id}>
      <EmployeesManagementContent />
    </EmployeeProvider>
  );
};

export default EmployeesManagementPage;
