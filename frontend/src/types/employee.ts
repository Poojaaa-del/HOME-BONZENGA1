export interface Employee {
  id: string;
  name: string;
  role: string;
  email: string;
  status: 'Active' | 'Inactive';
  phone?: string;
  hireDate?: string;
  salary?: number;
  department?: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeFormData {
  name: string;
  role: string;
  email: string;
  status: 'Active' | 'Inactive';
  phone?: string;
  hireDate?: string;
  salary?: number;
  department?: string;
}

export interface CreateEmployeeRequest {
  name: string;
  role: string;
  email: string;
  status: 'Active' | 'Inactive';
  phone?: string;
  hireDate?: string;
  salary?: number;
  department?: string;
}

export interface UpdateEmployeeRequest extends Partial<CreateEmployeeRequest> {
  id: string;
}

export interface EmployeeResponse {
  success: boolean;
  data?: Employee;
  message?: string;
}

export interface EmployeesResponse {
  success: boolean;
  data?: Employee[];
  message?: string;
}
