import { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Demo users for local authentication
const demoUsers = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@swachhmap.com',
    password: 'admin123',
    role: 'admin'
  },
  {
    id: '2',
    name: 'John Citizen',
    email: 'citizen@swachhmap.com',
    password: 'citizen123',
    role: 'citizen'
  },
  {
    id: '3',
    name: 'City Official',
    email: 'official@swachhmap.com',
    password: 'official123',
    role: 'official'
  },
  {
    id: '4',
    name: 'Demo User',
    email: 'demo@test.com',
    password: 'demo123',
    role: 'citizen'
  }
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('swachhmap_user');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        console.log('✅ User restored from localStorage:', userData.name);
      } catch (error) {
        console.error('❌ Error parsing saved user data:', error);
        localStorage.removeItem('swachhmap_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    console.log('🔐 Demo login attempt for:', email);
    
    // Simulate loading delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Find user in demo users
    const foundUser = demoUsers.find(u => 
      u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    
    if (foundUser) {
      const userData = {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
        role: foundUser.role
      };
      
      setUser(userData);
      localStorage.setItem('swachhmap_user', JSON.stringify(userData));
      console.log('✅ Demo login successful:', userData.name);
      
      return { success: true };
    } else {
      console.log('❌ Demo login failed: Invalid credentials');
      return { 
        success: false, 
        message: 'Invalid email or password. Try demo@test.com / demo123' 
      };
    }
  };

  const register = async (name, email, password, role = 'citizen') => {
    console.log('📝 Demo registration for:', email);
    
    // Simulate loading delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Check if user already exists
    const existingUser = demoUsers.find(u => 
      u.email.toLowerCase() === email.toLowerCase()
    );
    
    if (existingUser) {
      return { 
        success: false, 
        message: 'User with this email already exists' 
      };
    }
    
    // Create new user
    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      role
    };
    
    // Add to demo users (for this session)
    demoUsers.push({ ...newUser, password });
    
    setUser(newUser);
    localStorage.setItem('swachhmap_user', JSON.stringify(newUser));
    console.log('✅ Demo registration successful:', newUser.name);
    
    return { success: true };
  };

  const logout = () => {
    console.log('🚪 User logging out');
    setUser(null);
    localStorage.removeItem('swachhmap_user');
    console.log('✅ Logout completed');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading, demoUsers }}>
      {children}
    </AuthContext.Provider>
  );
};
