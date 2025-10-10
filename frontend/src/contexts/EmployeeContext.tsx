import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Employee, CreateEmployeeRequest, UpdateEmployeeRequest } from '@/types/employee';
import { employeeService } from '@/services/employeeService';
import { toast } from 'sonner';

interface EmployeeContextType {
  employees: Employee[];
  loading: boolean;
  error: string | null;
  fetchEmployees: () => Promise<void>;
  createEmployee: (employeeData: CreateEmployeeRequest) => Promise<boolean>;
  updateEmployee: (employeeData: UpdateEmployeeRequest) => Promise<boolean>;
  deleteEmployee: (employeeId: string) => Promise<boolean>;
  getEmployee: (employeeId: string) => Employee | undefined;
}

const EmployeeContext = createContext<EmployeeContextType | undefined>(undefined);

interface EmployeeProviderProps {
  children: ReactNode;
  vendorId: string;
}

export const EmployeeProvider: React.FC<EmployeeProviderProps> = ({ children, vendorId }) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEmployees = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await employeeService.getEmployees(vendorId);
      
      if (response.success && response.data) {
        setEmployees(response.data);
      } else {
        setError(response.message || 'Failed to fetch employees');
        toast.error(response.message || 'Failed to fetch employees');
      }
    } catch (err) {
      const errorMessage = 'An unexpected error occurred while fetching employees';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Error fetching employees:', err);
    } finally {
      setLoading(false);
    }
  };

  const createEmployee = async (employeeData: CreateEmployeeRequest): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await employeeService.createEmployee(employeeData);
      
      if (response.success && response.data) {
        setEmployees(prev => [...prev, response.data!]);
        toast.success(response.message || 'Employee created successfully');
        return true;
      } else {
        setError(response.message || 'Failed to create employee');
        toast.error(response.message || 'Failed to create employee');
        return false;
      }
    } catch (err) {
      const errorMessage = 'An unexpected error occurred while creating employee';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Error creating employee:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateEmployee = async (employeeData: UpdateEmployeeRequest): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await employeeService.updateEmployee(employeeData);
      
      if (response.success && response.data) {
        setEmployees(prev => 
          prev.map(emp => emp.id === employeeData.id ? response.data! : emp)
        );
        toast.success(response.message || 'Employee updated successfully');
        return true;
      } else {
        setError(response.message || 'Failed to update employee');
        toast.error(response.message || 'Failed to update employee');
        return false;
      }
    } catch (err) {
      const errorMessage = 'An unexpected error occurred while updating employee';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Error updating employee:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteEmployee = async (employeeId: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await employeeService.deleteEmployee(employeeId);
      
      if (response.success) {
        setEmployees(prev => prev.filter(emp => emp.id !== employeeId));
        toast.success(response.message || 'Employee deleted successfully');
        return true;
      } else {
        setError(response.message || 'Failed to delete employee');
        toast.error(response.message || 'Failed to delete employee');
        return false;
      }
    } catch (err) {
      const errorMessage = 'An unexpected error occurred while deleting employee';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Error deleting employee:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const getEmployee = (employeeId: string): Employee | undefined => {
    return employees.find(emp => emp.id === employeeId);
  };

  // Fetch employees on mount
  useEffect(() => {
    if (vendorId) {
      fetchEmployees();
    }
  }, [vendorId]);

  const value: EmployeeContextType = {
    employees,
    loading,
    error,
    fetchEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getEmployee
  };

  return (
    <EmployeeContext.Provider value={value}>
      {children}
    </EmployeeContext.Provider>
  );
};

export const useEmployees = (): EmployeeContextType => {
  const context = useContext(EmployeeContext);
  if (context === undefined) {
    throw new Error('useEmployees must be used within an EmployeeProvider');
  }
  return context;
};
