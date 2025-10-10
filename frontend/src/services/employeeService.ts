import axios from 'axios';
import { 
  Employee, 
  CreateEmployeeRequest, 
  UpdateEmployeeRequest, 
  EmployeeResponse, 
  EmployeesResponse 
} from '@/types/employee';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Mock data for development (will be replaced with real API calls)
const mockEmployees: Employee[] = [
  { 
    id: '1', 
    name: 'Sarah Johnson', 
    role: 'Hair Stylist', 
    email: 'sarah@salon.com', 
    status: 'Active',
    phone: '+1-555-0123',
    hireDate: '2023-01-15',
    salary: 45000,
    department: 'Hair Services',
    createdAt: '2023-01-15T00:00:00Z',
    updatedAt: '2023-01-15T00:00:00Z'
  },
  { 
    id: '2', 
    name: 'Mike Chen', 
    role: 'Barber', 
    email: 'mike@salon.com', 
    status: 'Active',
    phone: '+1-555-0124',
    hireDate: '2023-02-01',
    salary: 42000,
    department: 'Hair Services',
    createdAt: '2023-02-01T00:00:00Z',
    updatedAt: '2023-02-01T00:00:00Z'
  },
  { 
    id: '3', 
    name: 'Emma Davis', 
    role: 'Nail Technician', 
    email: 'emma@salon.com', 
    status: 'Inactive',
    phone: '+1-555-0125',
    hireDate: '2022-11-20',
    salary: 38000,
    department: 'Nail Services',
    createdAt: '2022-11-20T00:00:00Z',
    updatedAt: '2023-06-15T00:00:00Z'
  },
  { 
    id: '4', 
    name: 'Alex Rodriguez', 
    role: 'Massage Therapist', 
    email: 'alex@salon.com', 
    status: 'Active',
    phone: '+1-555-0126',
    hireDate: '2023-03-10',
    salary: 50000,
    department: 'Spa Services',
    createdAt: '2023-03-10T00:00:00Z',
    updatedAt: '2023-03-10T00:00:00Z'
  },
  { 
    id: '5', 
    name: 'Lisa Wang', 
    role: 'Esthetician', 
    email: 'lisa@salon.com', 
    status: 'Active',
    phone: '+1-555-0127',
    hireDate: '2023-01-30',
    salary: 43000,
    department: 'Skin Care',
    createdAt: '2023-01-30T00:00:00Z',
    updatedAt: '2023-01-30T00:00:00Z'
  },
  { 
    id: '6', 
    name: 'David Brown', 
    role: 'Receptionist', 
    email: 'david@salon.com', 
    status: 'Inactive',
    phone: '+1-555-0128',
    hireDate: '2022-09-15',
    salary: 32000,
    department: 'Administration',
    createdAt: '2022-09-15T00:00:00Z',
    updatedAt: '2023-05-20T00:00:00Z'
  },
  { 
    id: '7', 
    name: 'Maria Garcia', 
    role: 'Hair Colorist', 
    email: 'maria@salon.com', 
    status: 'Active',
    phone: '+1-555-0129',
    hireDate: '2023-04-05',
    salary: 47000,
    department: 'Hair Services',
    createdAt: '2023-04-05T00:00:00Z',
    updatedAt: '2023-04-05T00:00:00Z'
  },
  { 
    id: '8', 
    name: 'James Wilson', 
    role: 'Spa Manager', 
    email: 'james@salon.com', 
    status: 'Active',
    phone: '+1-555-0130',
    hireDate: '2022-12-01',
    salary: 55000,
    department: 'Management',
    createdAt: '2022-12-01T00:00:00Z',
    updatedAt: '2022-12-01T00:00:00Z'
  }
];

class EmployeeService {
  private baseURL = `${API_BASE_URL}/vendor/employees`;

  // Get all employees for a vendor
  async getEmployees(vendorId: string): Promise<EmployeesResponse> {
    try {
      // For now, return mock data
      // TODO: Replace with real API call when backend is ready
      // const response = await axios.get(`${this.baseURL}`, {
      //   headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
      // });
      
      return {
        success: true,
        data: mockEmployees
      };
    } catch (error) {
      console.error('Error fetching employees:', error);
      return {
        success: false,
        message: 'Failed to fetch employees'
      };
    }
  }

  // Get a single employee by ID
  async getEmployee(employeeId: string): Promise<EmployeeResponse> {
    try {
      // For now, return mock data
      // TODO: Replace with real API call when backend is ready
      // const response = await axios.get(`${this.baseURL}/${employeeId}`, {
      //   headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
      // });
      
      const employee = mockEmployees.find(emp => emp.id === employeeId);
      if (!employee) {
        return {
          success: false,
          message: 'Employee not found'
        };
      }

      return {
        success: true,
        data: employee
      };
    } catch (error) {
      console.error('Error fetching employee:', error);
      return {
        success: false,
        message: 'Failed to fetch employee'
      };
    }
  }

  // Create a new employee
  async createEmployee(employeeData: CreateEmployeeRequest): Promise<EmployeeResponse> {
    try {
      // For now, simulate API call with mock data
      // TODO: Replace with real API call when backend is ready
      // const response = await axios.post(`${this.baseURL}`, employeeData, {
      //   headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
      // });
      
      const newEmployee: Employee = {
        id: Date.now().toString(),
        ...employeeData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Add to mock data
      mockEmployees.push(newEmployee);

      return {
        success: true,
        data: newEmployee,
        message: 'Employee created successfully'
      };
    } catch (error) {
      console.error('Error creating employee:', error);
      return {
        success: false,
        message: 'Failed to create employee'
      };
    }
  }

  // Update an existing employee
  async updateEmployee(employeeData: UpdateEmployeeRequest): Promise<EmployeeResponse> {
    try {
      // For now, simulate API call with mock data
      // TODO: Replace with real API call when backend is ready
      // const response = await axios.put(`${this.baseURL}/${employeeData.id}`, employeeData, {
      //   headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
      // });
      
      const employeeIndex = mockEmployees.findIndex(emp => emp.id === employeeData.id);
      if (employeeIndex === -1) {
        return {
          success: false,
          message: 'Employee not found'
        };
      }

      const updatedEmployee: Employee = {
        ...mockEmployees[employeeIndex],
        ...employeeData,
        updatedAt: new Date().toISOString()
      };

      // Update mock data
      mockEmployees[employeeIndex] = updatedEmployee;

      return {
        success: true,
        data: updatedEmployee,
        message: 'Employee updated successfully'
      };
    } catch (error) {
      console.error('Error updating employee:', error);
      return {
        success: false,
        message: 'Failed to update employee'
      };
    }
  }

  // Delete an employee
  async deleteEmployee(employeeId: string): Promise<EmployeeResponse> {
    try {
      // For now, simulate API call with mock data
      // TODO: Replace with real API call when backend is ready
      // const response = await axios.delete(`${this.baseURL}/${employeeId}`, {
      //   headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
      // });
      
      const employeeIndex = mockEmployees.findIndex(emp => emp.id === employeeId);
      if (employeeIndex === -1) {
        return {
          success: false,
          message: 'Employee not found'
        };
      }

      // Remove from mock data
      mockEmployees.splice(employeeIndex, 1);

      return {
        success: true,
        message: 'Employee deleted successfully'
      };
    } catch (error) {
      console.error('Error deleting employee:', error);
      return {
        success: false,
        message: 'Failed to delete employee'
      };
    }
  }
}

export const employeeService = new EmployeeService();
