export interface User {
  _id: string;
  username: string;
  email: string;
  phoneNumber: string;
  role: 'admin' | 'manager' | 'user';
  isActive: boolean;
  canAccessCustomize: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
  lastLogin: string;
  avatar?: string;
  tags?: string[] | Tag[];
  // Keep id for backward compatibility
  id?: string;
}
export interface CustomerLead {
  _id: string; // hoặc _id tùy vào mongoDB
  name: string;
  phone: string;
  email: string;
  message: string;
  status: 'new' | 'consulted' | 'closed' | 'cancelled';
  isPotential: boolean;
  createdAt: string;
}
export interface CustomersResponse {
  success: boolean;
  data: CustomerLead[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
export interface Tag {
  _id: string;
  name: string;
  description: string;
  color: string;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface TagsResponse {
  success: boolean;
  data: Tag[];
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface Project {
  _id: string;
  name: string;
  description: string;
  images: string[];
  startDate: string;
  endDate: string;
  status: 'planning' | 'in_progress' | 'completed' | 'on_hold' | 'cancelled';
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface ProjectsResponse {
  success: boolean;
  count: number;
  total: number;
  page: number;
  pages: number;
  data: Project[];
}

export interface PropertyUnit {
  _id: string;
  project: {
    _id: string;
    name: string;
    description: string;
    images?: string[];
    startDate: string;
    endDate: string;
    status: string;
    createdAt: string;
    updatedAt: string;
    __v: number;
  };
  description: string;
  area: number;
  price: number;
  legalStatus: string;
  notes: string;
  status: 'new' | 'reserved' | 'sold' | 'available';
  assignedTo: {
    _id: string;
    username: string;
    email: string;
    password?: string;
    phoneNumber?: string;
    role?: string;
    isActive?: boolean;
    canAccessCustomize?: boolean;
    createdAt?: string;
    updatedAt?: string;
    __v?: number;
    lastLogin?: string;
  };
  images: string[];
  createdAt: string;
  updatedAt: string;
  __v: number;
  statusHistory?: any[];
  priceHistory?: {
    _id: string;
    propertyUnit: string;
    price: number;
    changedAt: string;
    changedBy: {
      _id: string;
      username: string;
    };
    notes: string;
  }[];
}

export interface PropertyUnitsResponse {
  success: boolean;
  data: PropertyUnit[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface AllPropertyUnitsResponse {
  success: boolean;
  count: number;
  total: number;
  page: number;
  pages: number;
  data: PropertyUnit[];
}

export interface UsersResponse {
  success: boolean;
  data: User[];
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface LoginCredentials {
  phoneNumber: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (phoneNumber: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}
