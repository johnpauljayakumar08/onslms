import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  School, 
  Settings, 
  LogOut, 
  ChevronRight, 
  Plus, 
  Video, 
  FileText, 
  Image as ImageIcon, 
  Code, 
  CheckCircle, 
  Clock, 
  BarChart3,
  Menu,
  X,
  Search,
  ChevronDown,
  Calendar,
  Check,
  ArrowLeft,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { User, Role } from './types';
import { GoogleGenAI, Type } from '@google/genai';

// --- Contexts ---
const AuthContext = createContext<{
  user: User | null;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => void;
} | null>(null);

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

// --- Components ---

const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' }>(
  ({ className, variant = 'primary', ...props }, ref) => {
    const variants = {
      primary: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm',
      secondary: 'bg-white text-gray-900 border border-gray-200 hover:bg-gray-50 shadow-sm',
      ghost: 'bg-transparent text-gray-600 hover:bg-gray-100',
      danger: 'bg-red-600 text-white hover:bg-red-700 shadow-sm',
    };
    return (
      <button
        ref={ref}
        className={`inline-flex items-center justify-center px-4 py-2 rounded-lg font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${className}`}
        {...props}
      />
    );
  }
);

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={`w-full px-4 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${className}`}
      {...props}
    />
  )
);

const Card = ({ children, className, ...props }: { children: React.ReactNode; className?: string; [key: string]: any }) => (
  <div className={`bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden ${className}`} {...props}>
    {children}
  </div>
);

// --- Pages ---

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError('Invalid credentials. Try admin@eduflow.com / admin123');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl mb-4 shadow-lg shadow-indigo-200">
            <BookOpen className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">EduFlow LMS</h1>
          <p className="text-slate-500 mt-2">Sign in to your learning portal</p>
        </div>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
              <Input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                placeholder="name@college.edu"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <Input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                placeholder="••••••••"
                required
              />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <Button type="submit" className="w-full py-3">Sign In</Button>
          </form>
          
          <div className="mt-8 pt-6 border-t border-slate-100">
            <p className="text-xs text-slate-400 text-center uppercase tracking-widest font-semibold">Demo Accounts</p>
            <div className="grid grid-cols-2 gap-2 mt-4">
              <div className="p-2 bg-slate-50 rounded border border-slate-100 text-[10px]">
                <p className="font-bold text-slate-600">Administrator</p>
                <p>admin@eduflow.com / admin123</p>
              </div>
              <div className="p-2 bg-slate-50 rounded border border-slate-100 text-[10px]">
                <p className="font-bold text-slate-600">Trainer</p>
                <p>trainer@eduflow.com / trainer123</p>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', roles: ['administrator', 'admin', 'trainer', 'student'] },
    { icon: School, label: 'Colleges', path: '/colleges', roles: ['administrator'] },
    { icon: Users, label: 'Users', path: '/users', roles: ['administrator', 'admin'] },
    { icon: BookOpen, label: 'Courses', path: '/courses', roles: ['administrator', 'admin', 'trainer', 'student'] },
    { icon: Code, label: 'Question Bank', path: '/question-bank', roles: ['administrator', 'admin', 'trainer'] },
    { icon: BarChart3, label: 'Reports', path: '/reports', roles: ['administrator', 'admin', 'trainer', 'student'] },
    { icon: Settings, label: 'Settings', path: '/settings', roles: ['administrator', 'admin', 'trainer', 'student'] },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(user?.role || ''));

  return (
    <div className="w-64 bg-white border-r border-slate-200 h-screen sticky top-0 flex flex-col">
      <div className="p-6 border-b border-slate-100 flex items-center gap-3">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
          <BookOpen className="text-white w-5 h-5" />
        </div>
        <span className="font-bold text-slate-900 text-lg tracking-tight">EduFlow</span>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {filteredItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors group"
          >
            <item.icon size={20} className="group-hover:text-indigo-600" />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div className="flex items-center gap-3 px-3 py-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold">
            {user?.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
            <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          className="w-full justify-start gap-3 text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={() => {
            logout();
            navigate('/login');
          }}
        >
          <LogOut size={20} />
          <span>Sign Out</span>
        </Button>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  
  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome back, {user?.name}</h1>
        <p className="text-slate-500 mt-1">Here's what's happening in your learning network today.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Total Courses', value: '24', icon: BookOpen, color: 'bg-blue-50 text-blue-600' },
          { label: 'Active Students', value: '1,280', icon: Users, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Assessments', value: '156', icon: CheckCircle, color: 'bg-amber-50 text-amber-600' },
          { label: 'Avg. Score', value: '84%', icon: BarChart3, color: 'bg-indigo-50 text-indigo-600' },
        ].map((stat, i) => (
          <Card key={i} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.color}`}>
                <stat.icon size={24} />
              </div>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">+12%</span>
            </div>
            <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-slate-900 text-lg">Recent Activity</h2>
            <Button variant="ghost" className="text-xs">View All</Button>
          </div>
          <div className="space-y-6">
            {[1, 2, 3, 4].map((_, i) => (
              <div key={i} className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex-shrink-0 flex items-center justify-center">
                  <BookOpen size={18} className="text-slate-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">New course "Advanced React Patterns" published</p>
                  <p className="text-xs text-slate-500 mt-0.5">by John Trainer • 2 hours ago</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-bold text-slate-900 text-lg mb-6">Upcoming Deadlines</h2>
          <div className="space-y-4">
            {[
              { title: 'Python Basics Quiz', date: 'Tomorrow, 10:00 AM', color: 'border-l-amber-500' },
              { title: 'Final Project Submission', date: 'Mar 15, 2024', color: 'border-l-red-500' },
              { title: 'System Design Interview', date: 'Mar 18, 2024', color: 'border-l-indigo-500' },
            ].map((item, i) => (
              <div key={i} className={`p-4 bg-slate-50 rounded-lg border-l-4 ${item.color}`}>
                <p className="text-sm font-bold text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                  <Clock size={12} /> {item.date}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// --- Main App Component ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, pass: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass })
    });
    if (!res.ok) throw new Error("Login failed");
    const data = await res.json();
    setUser(data);
    localStorage.setItem('user', JSON.stringify(data));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  if (loading) return null;

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <Router>
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
          <Route 
            path="/*" 
            element={
              user ? (
                <div className="flex min-h-screen bg-slate-50">
                  <Sidebar />
                  <main className="flex-1 overflow-y-auto">
                    <Routes>
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/colleges" element={<CollegesPage />} />
                      <Route path="/users" element={<UsersPage />} />
                      <Route path="/courses" element={<CoursesPage />} />
                      <Route path="/courses/:id" element={<CourseDetailPage />} />
                      <Route path="/question-bank" element={<QuestionBankPage />} />
                      <Route path="/assessment/:id" element={<AssessmentRunner />} />
                      <Route path="/reports" element={<ReportsPage />} />
                      <Route path="*" element={<Navigate to="/dashboard" />} />
                    </Routes>
                  </main>
                </div>
              ) : (
                <Navigate to="/login" />
              )
            } 
          />
        </Routes>
      </Router>
    </AuthContext.Provider>
  );
}

// --- Sub-pages (Placeholders for now, will expand) ---

const CollegesPage = () => {
  const [colleges, setColleges] = useState<any[]>([]);
  const [newCollege, setNewCollege] = useState('');

  useEffect(() => {
    fetch('/api/colleges').then(res => res.json()).then(setColleges);
  }, []);

  const handleAdd = async () => {
    if (!newCollege) return;
    const res = await fetch('/api/colleges', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCollege })
    });
    if (res.ok) {
      const data = await res.json();
      setColleges([...colleges, { id: data.id, name: newCollege }]);
      setNewCollege('');
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Colleges</h1>
          <p className="text-slate-500">Manage partner institutions and campuses.</p>
        </div>
        <div className="flex gap-2">
          <Input 
            placeholder="College Name" 
            value={newCollege} 
            onChange={e => setNewCollege(e.target.value)}
            className="w-64"
          />
          <Button onClick={handleAdd} className="gap-2">
            <Plus size={18} /> Add College
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {colleges.map(college => (
          <Card key={college.id} className="p-6 hover:border-indigo-200 transition-colors cursor-pointer group">
            <div className="flex items-center justify-between">
              <div className="p-3 bg-slate-50 rounded-xl text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                <School size={24} />
              </div>
              <ChevronRight size={18} className="text-slate-300 group-hover:text-indigo-400" />
            </div>
            <h3 className="font-bold text-slate-900 mt-4">{college.name}</h3>
            <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">ID: {college.id}</p>
          </Card>
        ))}
      </div>
    </div>
  );
};

const UsersPage = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [colleges, setColleges] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'student', college_id: ''
  });

  useEffect(() => {
    fetch('/api/users').then(res => res.json()).then(setUsers);
    fetch('/api/colleges').then(res => res.json()).then(setColleges);
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    if (res.ok) {
      const data = await res.json();
      setUsers([...users, { ...formData, id: data.id }]);
      setShowModal(false);
      setFormData({ name: '', email: '', password: '', role: 'student', college_id: '' });
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">User Management</h1>
          <p className="text-slate-500">Create and manage accounts for all roles.</p>
        </div>
        <Button onClick={() => setShowModal(true)} className="gap-2">
          <Plus size={18} /> Create User
        </Button>
      </div>

      <Card>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Role</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">College</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                      {u.name.charAt(0)}
                    </div>
                    <span className="font-semibold text-slate-900">{u.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-600">{u.email}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    u.role === 'administrator' ? 'bg-purple-100 text-purple-700' :
                    u.role === 'admin' ? 'bg-blue-100 text-blue-700' :
                    u.role === 'trainer' ? 'bg-amber-100 text-amber-700' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-500 text-sm">
                  {colleges.find(c => c.id === u.college_id)?.name || 'Global'}
                </td>
                <td className="px-6 py-4">
                  <Button variant="ghost" className="text-xs">Edit</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">Create New User</h2>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleCreate} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                  <Input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                  <Input type="password" required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                    <select 
                      className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20"
                      value={formData.role}
                      onChange={e => setFormData({...formData, role: e.target.value as any})}
                    >
                      <option value="student">Student</option>
                      <option value="trainer">Trainer</option>
                      <option value="admin">College Admin</option>
                      <option value="administrator">Super Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">College</label>
                    <select 
                      className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20"
                      value={formData.college_id}
                      onChange={e => setFormData({...formData, college_id: e.target.value})}
                    >
                      <option value="">Global / None</option>
                      {colleges.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="pt-4">
                  <Button type="submit" className="w-full py-3">Create Account</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const CoursesPage = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '' });

  useEffect(() => {
    const url = user?.role === 'student' ? `/api/courses?student_id=${user.id}` : 
                user?.role === 'trainer' ? `/api/courses?trainer_id=${user.id}` :
                `/api/courses`;
    fetch(url).then(res => res.json()).then(setCourses);
  }, [user]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/courses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        trainer_id: user?.id,
        college_id: user?.college_id
      })
    });
    if (res.ok) {
      const data = await res.json();
      setCourses([...courses, { ...formData, id: data.id, trainer_name: user?.name }]);
      setShowModal(false);
    }
  };

  const handleSeedDemo = async () => {
    const res = await fetch('/api/seed-demo', { method: 'POST' });
    if (res.ok) {
      fetch('/api/courses').then(res => res.json()).then(setCourses);
      alert("Sample course 'React Mastery' created with a quiz!");
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Courses</h1>
          <p className="text-slate-500">Explore and manage learning paths.</p>
        </div>
        <div className="flex gap-3">
          {user?.role !== 'student' && courses.length === 0 && (
            <Button variant="secondary" onClick={handleSeedDemo} className="gap-2">
              <Plus size={18} /> Create Sample Course
            </Button>
          )}
          {user?.role !== 'student' && (
            <Button onClick={() => setShowModal(true)} className="gap-2">
              <Plus size={18} /> Create Course
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => (
          <Link key={course.id} to={`/courses/${course.id}`}>
            <Card className="h-full hover:border-indigo-200 transition-all hover:shadow-md group">
              <div className="h-40 bg-slate-100 relative overflow-hidden">
                <img 
                  src={`https://picsum.photos/seed/${course.id}/800/400`} 
                  alt={course.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-3 left-3">
                  <span className="bg-white/90 backdrop-blur px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-slate-700 shadow-sm">
                    {course.trainer_name}
                  </span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-bold text-slate-900 text-lg group-hover:text-indigo-600 transition-colors">{course.name}</h3>
                <p className="text-slate-500 text-sm mt-2 line-clamp-2">{course.description}</p>
                <div className="mt-6 flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-7 h-7 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[8px] font-bold">
                        {i}
                      </div>
                    ))}
                    <div className="w-7 h-7 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[8px] font-bold text-slate-400">
                      +12
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-slate-400">12 Modules</span>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">Create New Course</h2>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleCreate} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Course Name</label>
                  <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <textarea 
                    className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 h-32"
                    required 
                    value={formData.description} 
                    onChange={e => setFormData({...formData, description: e.target.value})}
                  />
                </div>
                <div className="pt-4">
                  <Button type="submit" className="w-full py-3">Create Course</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const CourseDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [course, setCourse] = useState<any>(null);
  const [modules, setModules] = useState<any[]>([]);
  const [activeModule, setActiveModule] = useState<number | null>(null);
  const [topics, setTopics] = useState<any[]>([]);
  const [activeTopic, setActiveTopic] = useState<any>(null);
  const [materials, setMaterials] = useState<any[]>([]);
  const [assessments, setAssessments] = useState<any[]>([]);
  const [courseAssessments, setCourseAssessments] = useState<any[]>([]);
  const [viewingMaterial, setViewingMaterial] = useState<any>(null);
  const [showPracticeModal, setShowPracticeModal] = useState(false);
  const [allTopics, setAllTopics] = useState<any[]>([]);
  const [aiVideos, setAiVideos] = useState<any[]>([]);
  const [loadingAiVideos, setLoadingAiVideos] = useState(false);
  const [practiceConfig, setPracticeConfig] = useState({
    timeLimit: 20,
    questionCount: 10,
    type: '',
    topicIds: [] as number[],
    moduleIds: [] as number[]
  });

  useEffect(() => {
    fetch(`/api/courses`).then(res => res.json()).then(data => {
      setCourse(data.find((c: any) => c.id === Number(id)));
    });
    fetch(`/api/courses/${id}/modules`).then(res => res.json()).then(setModules);
    fetch(`/api/courses/${id}/topics`).then(res => res.json()).then(setAllTopics);
    fetch(`/api/assessments?course_id=${id}`).then(res => res.json()).then(setCourseAssessments);
  }, [id]);

  useEffect(() => {
    if (activeModule) {
      fetch(`/api/modules/${activeModule}/topics`).then(res => res.json()).then(setTopics);
    }
  }, [activeModule]);

  useEffect(() => {
    if (activeTopic) {
      fetch(`/api/topics/${activeTopic.id}/materials`).then(res => res.json()).then(setMaterials);
      fetch(`/api/assessments?topic_id=${activeTopic.id}`).then(res => res.json()).then(setAssessments);
      
      // Fetch AI suggested videos
      const fetchAiVideos = async () => {
        setLoadingAiVideos(true);
        setAiVideos([]);
        try {
          const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
          const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `Suggest 3 highly relevant educational YouTube videos for the topic "${activeTopic.name}" in the context of "${course?.name || 'Computer Science'}". Return ONLY a JSON array of objects with "title", "url", "channel", and "duration" properties.`,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    url: { type: Type.STRING },
                    channel: { type: Type.STRING },
                    duration: { type: Type.STRING }
                  },
                  required: ["title", "url", "channel", "duration"]
                }
              }
            }
          });
          const videos = JSON.parse(response.text || "[]");
          setAiVideos(videos);
        } catch (error) {
          console.error("Failed to fetch AI videos:", error);
        } finally {
          setLoadingAiVideos(false);
        }
      };
      fetchAiVideos();
    }
  }, [activeTopic, course]);

  const canManage = user?.role === 'trainer' || user?.role === 'administrator' || user?.role === 'admin';

  const handleAddModule = async () => {
    const name = prompt("Enter module name:");
    if (!name) return;
    const res = await fetch('/api/modules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ course_id: id, name })
    });
    if (res.ok) {
      const data = await res.json();
      setModules([...modules, { id: data.id, name, course_id: Number(id) }]);
    }
  };

  const handleAddTopic = async () => {
    if (!activeModule) return;
    const name = prompt("Enter topic name:");
    if (!name) return;
    const res = await fetch('/api/topics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ module_id: activeModule, name })
    });
    if (res.ok) {
      const data = await res.json();
      setTopics([...topics, { id: data.id, name, module_id: activeModule }]);
    }
  };

  const handleAddMaterial = async () => {
    if (!activeTopic) return;
    const title = prompt("Enter material title:");
    const type = prompt("Enter type (video, ppt, text, image):") as any;
    const content = prompt("Enter content (URL or text):");
    if (!title || !type || !content) return;
    const res = await fetch('/api/materials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic_id: activeTopic.id, title, type, content })
    });
    if (res.ok) {
      const data = await res.json();
      setMaterials([...materials, { id: data.id, topic_id: activeTopic.id, title, type, content }]);
    }
  };

  const handleGeneratePractice = async () => {
    const res = await fetch('/api/assessments/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: user?.id,
        topic_id: activeTopic?.id || null,
        topic_ids: practiceConfig.topicIds,
        module_ids: practiceConfig.moduleIds,
        course_id: !activeTopic ? id : null,
        type_filter: practiceConfig.type || null,
        limit: practiceConfig.questionCount,
        time_limit: practiceConfig.timeLimit
      })
    });
    if (res.ok) {
      const data = await res.json();
      const newAss = { 
        id: data.id, 
        title: `Practice: ${practiceConfig.type || 'Mixed'} Test`, 
        time_limit: practiceConfig.timeLimit 
      };
      if (activeTopic) {
        setAssessments([...assessments, newAss]);
      } else {
        setCourseAssessments([...courseAssessments, newAss]);
      }
      setShowPracticeModal(false);
      alert("Practice test generated from Question Bank!");
    } else {
      const err = await res.json();
      alert(err.error || "Failed to generate test");
    }
  };

  const handleAddAssessment = async () => {
    const title = prompt("Enter assessment title:");
    const time_limit = Number(prompt("Enter time limit (minutes):"));
    if (!title || isNaN(time_limit)) return;
    
    // Auto-link some questions from the bank for this topic/course
    let qRes = await fetch(`/api/questions?${activeTopic ? `topic_id=${activeTopic.id}` : `course_id=${id}`}`);
    let bankQuestions = await qRes.json();
    
    // If no specific questions, fetch general ones
    if (bankQuestions.length === 0) {
      qRes = await fetch('/api/questions');
      bankQuestions = await qRes.json();
    }

    const question_ids = bankQuestions.slice(0, 5).map((q: any) => q.id);

    if (question_ids.length === 0) {
      alert("Warning: No questions found in the Question Bank for this topic/course. The assessment will be empty.");
    }

    const res = await fetch('/api/assessments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        topic_id: activeTopic?.id || null, 
        course_id: !activeTopic ? id : null,
        title, 
        time_limit,
        created_by: user?.id,
        question_ids
      })
    });
    if (res.ok) {
      const data = await res.json();
      const newAss = { id: data.id, title, time_limit };
      if (activeTopic) {
        setAssessments([...assessments, newAss]);
      } else {
        setCourseAssessments([...courseAssessments, newAss]);
      }
      alert(`Assessment created with ${question_ids.length} questions from the bank!`);
    }
  };

  if (!course) return <div className="p-8">Loading...</div>;

  return (
    <div className="flex h-[calc(100vh-0px)]">
      {/* Sidebar for Course Structure */}
      <div className="w-80 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-6 border-b border-slate-100">
          <Link to="/courses" className="text-xs font-bold text-indigo-600 flex items-center gap-1 mb-2 hover:underline">
            <ChevronRight size={14} className="rotate-180" /> Back to Courses
          </Link>
          <h1 className="text-xl font-bold text-slate-900">{course.name}</h1>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {modules.map(mod => (
            <div key={mod.id} className="space-y-1">
              <button 
                onClick={() => setActiveModule(activeModule === mod.id ? null : mod.id)}
                className={`w-full flex items-center justify-between p-3 rounded-lg font-bold text-sm transition-colors ${
                  activeModule === mod.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{mod.name}</span>
                <ChevronDown size={16} className={`transition-transform ${activeModule === mod.id ? 'rotate-180' : ''}`} />
              </button>
              {activeModule === mod.id && (
                <div className="pl-4 space-y-1 mt-1">
                  {topics.map(topic => (
                    <button 
                      key={topic.id}
                      onClick={() => setActiveTopic(topic)}
                      className={`w-full text-left p-2 rounded-md text-xs font-medium transition-colors ${
                        activeTopic?.id === topic.id ? 'text-indigo-600 bg-indigo-50/50' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {topic.name}
                    </button>
                  ))}
                  {user?.role !== 'student' && (
                    <button 
                      onClick={handleAddTopic}
                      className="w-full text-left p-2 text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1"
                    >
                      <Plus size={12} /> Add Topic
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
          <div className="pt-4 border-t border-slate-100 mt-4">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2">Course Level</h3>
            <button 
              onClick={() => setActiveTopic(null)}
              className={`w-full text-left p-3 rounded-lg font-bold text-sm transition-colors ${
                !activeTopic ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Overall Assessments
            </button>
          </div>

          {canManage && (
            <Button variant="secondary" className="w-full text-xs py-2 mt-4" onClick={handleAddModule}>
              <Plus size={14} /> Add Module
            </Button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto bg-slate-50">
        {activeTopic ? (
          <div className="p-8 max-w-4xl mx-auto">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-slate-900">{activeTopic.name}</h2>
              <p className="text-slate-500 mt-2">Topic materials and assessments</p>
            </div>

            <div className="space-y-8">
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <FileText size={20} className="text-indigo-600" /> Study Materials
                  </h3>
                  {canManage && <Button variant="ghost" className="text-xs" onClick={handleAddMaterial}><Plus size={14} /> Add Material</Button>}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {materials.map(mat => (
                    <Card key={mat.id} className="p-4 flex items-center gap-4 hover:border-indigo-200 transition-colors cursor-pointer" onClick={() => setViewingMaterial(mat)}>
                      <div className={`p-3 rounded-lg ${
                        mat.type === 'video' ? 'bg-red-50 text-red-600' :
                        mat.type === 'ppt' ? 'bg-orange-50 text-orange-600' :
                        mat.type === 'image' ? 'bg-blue-50 text-blue-600' :
                        'bg-slate-50 text-slate-600'
                      }`}>
                        {mat.type === 'video' ? <Video size={20} /> : 
                         mat.type === 'image' ? <ImageIcon size={20} /> : 
                         <FileText size={20} />}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-slate-900 text-sm">{mat.title}</p>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">{mat.type}</p>
                      </div>
                      <ChevronRight size={16} className="text-slate-300" />
                    </Card>
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Video size={20} className="text-red-600" /> AI Suggested Videos
                  </h3>
                </div>
                {loadingAiVideos ? (
                  <div className="flex items-center justify-center p-8 text-slate-400">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mr-3"></div>
                    Finding relevant videos...
                  </div>
                ) : aiVideos.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {aiVideos.map((video, idx) => (
                      <a key={idx} href={video.url} target="_blank" rel="noopener noreferrer" className="block">
                        <Card className="p-4 h-full flex flex-col hover:border-red-200 transition-colors cursor-pointer group">
                          <div className="bg-slate-100 rounded-lg aspect-video mb-3 flex items-center justify-center relative overflow-hidden">
                            <Video size={32} className="text-slate-300 group-hover:scale-110 transition-transform" />
                            <div className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                              {video.duration}
                            </div>
                          </div>
                          <p className="font-bold text-slate-900 text-sm line-clamp-2 mb-1">{video.title}</p>
                          <p className="text-xs text-slate-500 mt-auto">{video.channel}</p>
                        </Card>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No AI suggestions available at the moment.</p>
                )}
              </section>

              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <CheckCircle size={20} className="text-emerald-600" /> Topic Assessments
                  </h3>
                  <div className="flex gap-2">
                    {user?.role === 'student' && (
                      <Button variant="secondary" className="text-xs" onClick={() => setShowPracticeModal(true)}>
                        <Plus size={14} /> Generate Practice Test
                      </Button>
                    )}
                    {canManage && (
                      <Button variant="ghost" className="text-xs" onClick={handleAddAssessment}>
                        <Plus size={14} /> Create Test
                      </Button>
                    )}
                  </div>
                </div>
                <div className="space-y-3">
                  {assessments.map(ass => (
                    <Card key={ass.id} className="p-5 flex items-center justify-between hover:border-emerald-200 transition-colors">
                      <div>
                        <p className="font-bold text-slate-900">{ass.title}</p>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <Clock size={12} /> {ass.time_limit} mins
                          </span>
                        </div>
                      </div>
                      <Link to={`/assessment/${ass.id}`}>
                        <Button variant="secondary" className="text-xs">Start Test</Button>
                      </Link>
                    </Card>
                  ))}
                </div>
              </section>
            </div>
          </div>
        ) : (
          <div className="p-8 max-w-4xl mx-auto">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-slate-900">Overall Course Assessments</h2>
              <p className="text-slate-500 mt-2">Final exams and comprehensive tests for {course.name}</p>
            </div>
            
            <section>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle size={20} className="text-indigo-600" /> Course Level Tests
                </h3>
                <div className="flex gap-2">
                  {user?.role === 'student' && (
                    <Button variant="secondary" className="text-xs" onClick={() => setShowPracticeModal(true)}>
                      <Plus size={14} /> Generate Practice Test
                    </Button>
                  )}
                  {canManage && (
                    <Button variant="ghost" className="text-xs" onClick={handleAddAssessment}>
                      <Plus size={14} /> Create Overall Test
                    </Button>
                  )}
                </div>
              </div>
              <div className="space-y-3">
                {courseAssessments.map(ass => (
                  <Card key={ass.id} className="p-5 flex items-center justify-between hover:border-indigo-200 transition-colors">
                    <div>
                      <p className="font-bold text-slate-900">{ass.title}</p>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <Clock size={12} /> {ass.time_limit} mins
                        </span>
                      </div>
                    </div>
                    <Link to={`/assessment/${ass.id}`}>
                      <Button variant="secondary" className="text-xs">Start Test</Button>
                    </Link>
                  </Card>
                ))}
                {courseAssessments.length === 0 && (
                  <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-200 text-slate-400">
                    No course-level assessments available yet.
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Practice Test Generation Modal */}
      <AnimatePresence>
        {showPracticeModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-8 z-[110]">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-indigo-600 text-white">
                <div>
                  <h2 className="text-2xl font-bold">Generate Practice</h2>
                  <p className="text-indigo-100 text-sm mt-1">Customized test for {activeTopic?.name || 'Overall Course'}</p>
                </div>
                <button onClick={() => setShowPracticeModal(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>
              
              <div className="p-8 space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Question Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['mixed', 'mcq', 'coding'].map(t => (
                      <button
                        key={t}
                        onClick={() => setPracticeConfig({...practiceConfig, type: t === 'mixed' ? '' : t})}
                        className={`py-2 rounded-xl text-xs font-bold border-2 transition-all ${
                          (t === 'mixed' && practiceConfig.type === '') || practiceConfig.type === t
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                            : 'border-slate-100 text-slate-500 hover:border-slate-200'
                        }`}
                      >
                        {t.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Time Limit (mins)</label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        type="number" 
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-indigo-500 focus:outline-none font-bold"
                        value={practiceConfig.timeLimit}
                        onChange={e => setPracticeConfig({...practiceConfig, timeLimit: Number(e.target.value)})}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Questions</label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        type="number" 
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-indigo-500 focus:outline-none font-bold"
                        value={practiceConfig.questionCount}
                        onChange={e => setPracticeConfig({...practiceConfig, questionCount: Number(e.target.value)})}
                      />
                    </div>
                  </div>
                </div>

                {!activeTopic && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Select Modules</label>
                      <div className="max-h-32 overflow-y-auto border-2 border-slate-100 rounded-xl p-2 bg-slate-50 space-y-1">
                        {modules.map(m => (
                          <label key={m.id} className="flex items-center gap-2 p-2 hover:bg-slate-100 rounded-lg cursor-pointer">
                            <input 
                              type="checkbox" 
                              className="rounded text-indigo-600 focus:ring-indigo-500"
                              checked={practiceConfig.moduleIds.includes(m.id)}
                              onChange={(e) => {
                                const newIds = e.target.checked 
                                  ? [...practiceConfig.moduleIds, m.id]
                                  : practiceConfig.moduleIds.filter(id => id !== m.id);
                                setPracticeConfig({...practiceConfig, moduleIds: newIds});
                              }}
                            />
                            <span className="text-sm font-medium text-slate-700">{m.name}</span>
                          </label>
                        ))}
                        {modules.length === 0 && <p className="text-xs text-slate-400 p-2">No modules available</p>}
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Select Topics</label>
                      <div className="max-h-32 overflow-y-auto border-2 border-slate-100 rounded-xl p-2 bg-slate-50 space-y-1">
                        {allTopics.map(t => (
                          <label key={t.id} className="flex items-center gap-2 p-2 hover:bg-slate-100 rounded-lg cursor-pointer">
                            <input 
                              type="checkbox" 
                              className="rounded text-indigo-600 focus:ring-indigo-500"
                              checked={practiceConfig.topicIds.includes(t.id)}
                              onChange={(e) => {
                                const newIds = e.target.checked 
                                  ? [...practiceConfig.topicIds, t.id]
                                  : practiceConfig.topicIds.filter(id => id !== t.id);
                                setPracticeConfig({...practiceConfig, topicIds: newIds});
                              }}
                            />
                            <span className="text-sm font-medium text-slate-700">{t.name}</span>
                          </label>
                        ))}
                        {allTopics.length === 0 && <p className="text-xs text-slate-400 p-2">No topics available</p>}
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-4">
                  <Button className="w-full py-4 rounded-2xl text-lg font-bold shadow-lg shadow-indigo-200" onClick={handleGeneratePractice}>
                    Create Practice Test
                  </Button>
                  <p className="text-center text-[10px] text-slate-400 mt-4 font-medium">
                    Questions are randomly selected from the Question Bank based on your criteria.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Material Viewer Modal */}
      <AnimatePresence>
        {viewingMaterial && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-8 z-[100]">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[80vh] flex flex-col overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-600 rounded-lg text-white">
                    {viewingMaterial.type === 'video' ? <Video size={20} /> : 
                     viewingMaterial.type === 'image' ? <ImageIcon size={20} /> : 
                     <FileText size={20} />}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{viewingMaterial.title}</h2>
                    <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">{viewingMaterial.type}</p>
                  </div>
                </div>
                <button onClick={() => setViewingMaterial(null)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>
              <div className="flex-1 bg-slate-900 flex items-center justify-center overflow-hidden">
                {viewingMaterial.type === 'video' ? (
                  <div className="w-full h-full flex items-center justify-center p-4">
                    <div className="aspect-video w-full max-w-4xl bg-black rounded-xl overflow-hidden shadow-2xl relative group">
                      <video 
                        src={viewingMaterial.content} 
                        controls 
                        className="w-full h-full"
                        poster={`https://picsum.photos/seed/${viewingMaterial.id}/1280/720`}
                      />
                      {/* Placeholder for video player UI if content is just a URL */}
                      {!viewingMaterial.content.includes('.') && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-white bg-indigo-600/20">
                          <Video size={64} className="mb-4 opacity-50" />
                          <p className="font-bold text-lg">Video Stream: {viewingMaterial.title}</p>
                          <p className="text-sm opacity-70 mt-2">Simulated Video Player for Demo</p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : viewingMaterial.type === 'image' ? (
                  <div className="flex-1 bg-slate-100 flex items-center justify-center p-8">
                    <img 
                      src={viewingMaterial.content} 
                      alt={viewingMaterial.title} 
                      className="max-w-full max-h-full object-contain rounded-xl shadow-2xl" 
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${viewingMaterial.id}/800/600?blur=2`;
                      }}
                    />
                  </div>
                ) : (
                  <div className="w-full h-full bg-white p-12 overflow-y-auto">
                    <div className="max-w-3xl mx-auto">
                      <div className="markdown-body">
                        <h1 className="text-4xl font-bold mb-8">{viewingMaterial.title}</h1>
                        <p className="text-lg leading-relaxed text-slate-700 whitespace-pre-wrap">
                          {viewingMaterial.content}
                        </p>
                        {/* Mock document content for demo */}
                        <div className="mt-12 p-8 bg-slate-50 rounded-2xl border border-slate-100">
                          <h3 className="font-bold text-slate-900 mb-4">Document Summary</h3>
                          <p className="text-sm text-slate-600">
                            This document provides comprehensive coverage of {viewingMaterial.title}. 
                            Please review all sections carefully before attempting the practice quiz.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const QuestionBankPage = () => {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [modules, setModules] = useState<any[]>([]);
  const [topics, setTopics] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    course_id: '', module_id: '', topic_id: '', type: 'mcq', content: '', options: ['', '', '', ''], correct_answer: '', points: 1
  });

  useEffect(() => {
    fetch('/api/questions').then(res => res.json()).then(setQuestions);
    fetch('/api/courses').then(res => res.json()).then(setCourses);
  }, []);

  useEffect(() => {
    if (formData.course_id) {
      fetch(`/api/courses/${formData.course_id}/modules`).then(res => res.json()).then(setModules);
    }
  }, [formData.course_id]);

  useEffect(() => {
    if (formData.module_id) {
      fetch(`/api/modules/${formData.module_id}/topics`).then(res => res.json()).then(setTopics);
    }
  }, [formData.module_id]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      options: formData.type === 'mcq' ? JSON.stringify(formData.options) : null
    };
    const res = await fetch('/api/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      setQuestions([...questions, { ...payload, id: data.id }]);
      setShowModal(false);
      setFormData({ ...formData, content: '', options: ['', '', '', ''], correct_answer: '' });
    }
  };

  const handleSeedData = async () => {
    const res = await fetch('/api/seed-demo', { method: 'POST' });
    if (res.ok) {
      fetch('/api/questions').then(res => res.json()).then(setQuestions);
      alert("Sample questions and a demo course have been added!");
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Question Bank</h1>
          <p className="text-slate-500">Centralized repository for all assessment questions.</p>
        </div>
        <div className="flex gap-3">
          {questions.length === 0 && (
            <Button variant="secondary" onClick={handleSeedData} className="gap-2">
              <Plus size={18} /> Seed Sample Questions
            </Button>
          )}
          <Button onClick={() => setShowModal(true)} className="gap-2">
            <Plus size={18} /> Add Question
          </Button>
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="p-20 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
          <div className="w-20 h-20 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search size={40} />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Your Question Bank is Empty</h2>
          <p className="text-slate-500 mb-8 max-w-sm mx-auto">Start by adding questions manually or use the seed button to populate with samples.</p>
          <Button onClick={() => setShowModal(true)} className="gap-2 px-8">
            <Plus size={18} /> Create First Question
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {questions.map(q => (
            <Card key={q.id} className="p-6 hover:shadow-lg transition-shadow border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest ${
                  q.type === 'mcq' ? 'bg-indigo-50 text-indigo-600' :
                  q.type === 'coding' ? 'bg-emerald-50 text-emerald-600' :
                  'bg-amber-50 text-amber-600'
                }`}>
                  {q.type}
                </span>
                <span className="text-xs font-bold text-slate-400">{q.points} pts</span>
              </div>
              <p className="font-bold text-slate-900 line-clamp-3 leading-relaxed">{q.content}</p>
              <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                    {courses.find(c => c.id === q.course_id)?.name || 'General'}
                  </span>
                </div>
                <Button variant="ghost" className="text-xs h-8 text-indigo-600 hover:bg-indigo-50">Edit</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">Add Question to Bank</h2>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleCreate} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Course</label>
                    <select className="w-full px-3 py-2 border rounded-lg" value={formData.course_id} onChange={e => setFormData({...formData, course_id: e.target.value})}>
                      <option value="">Select Course</option>
                      {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Module</label>
                    <select className="w-full px-3 py-2 border rounded-lg" value={formData.module_id} onChange={e => setFormData({...formData, module_id: e.target.value})}>
                      <option value="">Select Module</option>
                      {modules.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Topic</label>
                    <select className="w-full px-3 py-2 border rounded-lg" value={formData.topic_id} onChange={e => setFormData({...formData, topic_id: e.target.value})}>
                      <option value="">Select Topic</option>
                      {topics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Question Type</label>
                  <select className="w-full px-3 py-2 border rounded-lg" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as any})}>
                    <option value="mcq">Multiple Choice</option>
                    <option value="coding">Coding Challenge</option>
                    <option value="descriptive">Descriptive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Question Content</label>
                  <textarea className="w-full px-3 py-2 border rounded-lg h-24" value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} required />
                </div>

                {formData.type === 'mcq' && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">Options</label>
                    {formData.options.map((opt, i) => (
                      <div key={i} className="flex gap-2">
                        <Input placeholder={`Option ${i+1}`} value={opt} onChange={e => {
                          const newOpts = [...formData.options];
                          const oldOpt = newOpts[i];
                          newOpts[i] = e.target.value;
                          let newCorrect = formData.correct_answer;
                          if (newCorrect === oldOpt && oldOpt !== '') {
                            newCorrect = e.target.value;
                          }
                          setFormData({...formData, options: newOpts, correct_answer: newCorrect});
                        }} />
                        <input type="radio" name="correct" checked={formData.correct_answer === opt && opt !== ''} onChange={() => setFormData({...formData, correct_answer: opt})} />
                      </div>
                    ))}
                  </div>
                )}

                {formData.type === 'coding' && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Correct Solution (Reference)</label>
                    <textarea className="w-full px-3 py-2 border rounded-lg h-32 font-mono" value={formData.correct_answer} onChange={e => setFormData({...formData, correct_answer: e.target.value})} />
                  </div>
                )}

                {formData.type === 'descriptive' && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Correct Answer (Reference)</label>
                    <textarea className="w-full px-3 py-2 border rounded-lg h-32" value={formData.correct_answer} onChange={e => setFormData({...formData, correct_answer: e.target.value})} />
                  </div>
                )}

                <div className="pt-4">
                  <Button type="submit" className="w-full py-3">Save to Question Bank</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const AssessmentRunner = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [assessment, setAssessment] = useState<any>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<any[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [startTime] = useState(Date.now());
  const [lastSwitchTime, setLastSwitchTime] = useState(Date.now());
  const [submissionResult, setSubmissionResult] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/assessments/${id}`).then(res => res.json()).then(data => {
      setAssessment(data);
      setTimeLeft(data.time_limit * 60);
      setAnswers(data.questions.map((q: any) => ({ question_id: q.id, answer: '', time_taken: 0 })));
      setLastSwitchTime(Date.now());
    });
  }, [id]);

  useEffect(() => {
    if (timeLeft > 0 && !isFinished) {
      const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && assessment) {
      handleSubmit();
    }
  }, [timeLeft, isFinished, assessment]);

  const updateTimeForCurrentQuestion = () => {
    const now = Date.now();
    const diff = Math.floor((now - lastSwitchTime) / 1000);
    setAnswers(prev => {
      const newAns = [...prev];
      if (newAns[currentQuestionIdx]) {
        newAns[currentQuestionIdx].time_taken += diff;
      }
      return newAns;
    });
    setLastSwitchTime(now);
  };

  const handleNext = () => {
    updateTimeForCurrentQuestion();
    if (currentQuestionIdx < assessment.questions.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    updateTimeForCurrentQuestion();
    if (currentQuestionIdx > 0) {
      setCurrentQuestionIdx(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    const now = Date.now();
    const diff = Math.floor((now - lastSwitchTime) / 1000);
    const finalAnswers = [...answers];
    if (finalAnswers[currentQuestionIdx]) {
      finalAnswers[currentQuestionIdx].time_taken += diff;
    }
    setAnswers(finalAnswers);
    setLastSwitchTime(now);

    setIsFinished(true);
    const totalTime = Math.floor((now - startTime) / 1000);
    
    // Auto-eval for all types
    let score = 0;
    const evaluatedAnswers = finalAnswers.map(ans => {
      const q = assessment.questions.find((q: any) => q.id === ans.question_id);
      let isCorrect = false;
      
      if (q) {
        if (q.type === 'mcq') {
          isCorrect = ans.answer === q.correct_answer;
        } else if (q.type === 'coding') {
          const normalize = (str: string) => (str || '').replace(/\s+/g, '').toLowerCase();
          isCorrect = normalize(ans.answer) === normalize(q.correct_answer);
        } else if (q.type === 'descriptive') {
          // Descriptive questions are manually evaluated
          isCorrect = false;
        }
      }
      
      if (isCorrect && q) score += q.points;
      return { ...ans, is_correct: isCorrect };
    });

    const res = await fetch('/api/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: user?.id,
        assessment_id: id,
        score,
        total_time: totalTime,
        answers: evaluatedAnswers
      })
    });

    if (res.ok) {
      const data = await res.json();
      const subRes = await fetch(`/api/submissions/${data.id}`).then(r => r.json());
      setSubmissionResult(subRes);
    }
  };

  if (!assessment) return <div className="p-8">Loading Assessment...</div>;
  if (assessment.questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-8">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }} 
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full"
        >
          <Card className="p-10 text-center shadow-2xl border-0 bg-white/80 backdrop-blur-xl">
            <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-3xl flex items-center justify-center mx-auto mb-8 rotate-3">
              <AlertCircle size={40} />
            </div>
            <h2 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight">Empty Assessment</h2>
            <p className="text-slate-500 mb-8 leading-relaxed">
              This assessment doesn't have any questions linked to it yet. 
              {user?.role !== 'student' ? ' As a trainer, you can add questions from the Question Bank.' : ' Please contact your instructor to populate this test.'}
            </p>
            
            <div className="space-y-3">
              {user?.role !== 'student' && (
                <Button 
                  onClick={() => navigate('/question-bank')} 
                  className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all font-bold"
                >
                  Go to Question Bank
                </Button>
              )}
              <Button 
                variant="secondary" 
                onClick={() => navigate('/dashboard')} 
                className="w-full py-4 rounded-2xl border-2 border-slate-200 hover:bg-slate-50 transition-all font-bold"
              >
                Back to Dashboard
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (isFinished && submissionResult) {
    const totalQuestions = submissionResult.answers.length;
    const correctAnswers = submissionResult.answers.filter((a: any) => a.is_correct).length;
    const totalPoints = submissionResult.answers.reduce((acc: number, a: any) => acc + (a.question_points || 0), 0);
    const earnedPoints = submissionResult.answers.reduce((acc: number, a: any) => acc + (a.is_correct ? (a.question_points || 0) : 0), 0);
    const percentage = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
    
    return (
      <div className="min-h-screen bg-slate-100 py-12 px-4">
        <motion.div 
          initial={{ y: 20, opacity: 0 }} 
          animate={{ y: 0, opacity: 1 }}
          className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden"
        >
          {/* Header Section */}
          <div className="bg-indigo-600 p-10 text-white relative overflow-hidden">
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-indigo-400/20 rounded-full blur-3xl"></div>
            
            <button 
              onClick={() => navigate('/dashboard')}
              className="absolute top-6 right-6 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors z-10"
            >
              <X size={20} />
            </button>

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
              <div className="space-y-3">
                <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">Assessment Completed</span>
                <h1 className="text-4xl font-bold tracking-tight">{submissionResult.assessment_title}</h1>
                <p className="text-indigo-100 text-lg max-w-md">{submissionResult.assessment_description || 'Great job on completing your test!'}</p>
              </div>
              
              <div className="bg-white text-indigo-600 p-6 rounded-3xl shadow-2xl flex flex-col items-center justify-center min-w-[180px] border-4 border-indigo-500/20">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-1 opacity-60">Final Score</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-black">{earnedPoints}</span>
                  <span className="text-xl font-bold opacity-40">/ {totalPoints}</span>
                </div>
                <div className="mt-3 px-3 py-1 bg-indigo-50 rounded-full text-xs font-bold">
                  {percentage}% Proficiency
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats Bar */}
          <div className="bg-slate-50 border-b border-slate-100 px-10 py-6 flex flex-wrap gap-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-indigo-600">
                <Clock size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Time Taken</p>
                <p className="text-sm font-bold text-slate-700">
                  {Math.floor(submissionResult.total_time / 60)}m {submissionResult.total_time % 60}s
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-emerald-600">
                <CheckCircle size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Accuracy</p>
                <p className="text-sm font-bold text-slate-700">{correctAnswers} / {totalQuestions} Correct</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-amber-600">
                <Calendar size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Submitted</p>
                <p className="text-sm font-bold text-slate-700">
                  {format(new Date(submissionResult.submitted_at), 'MMM d, h:mm a')}
                </p>
              </div>
            </div>
          </div>

          {/* Results Summary */}
          <div className="p-8 bg-slate-50 border-b border-slate-100">
            <div className="flex items-center gap-2 mb-6">
              <BookOpen size={20} className="text-indigo-600" />
              <h2 className="text-xl font-bold text-slate-900">Questions Attempted <span className="text-slate-400 font-normal">({totalQuestions} questions)</span></h2>
            </div>

            <div className="space-y-6">
              {submissionResult.answers.map((ans: any, idx: number) => (
                <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center font-bold text-sm">
                      {idx + 1}
                    </div>
                    <div className="flex-1 space-y-4">
                      <h3 className="text-lg font-medium text-slate-800 leading-relaxed">
                        {ans.question_content}
                      </h3>
                      
                      {ans.question_type === 'mcq' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {JSON.parse(ans.question_options || '[]').map((opt: string, optIdx: number) => {
                            const isSelected = ans.answer === opt;
                            const isCorrect = ans.question_correct_answer === opt;
                            
                            let bgColor = 'bg-white';
                            let borderColor = 'border-slate-100';
                            let textColor = 'text-slate-600';
                            let icon = null;
                            let feedback = null;

                            if (isCorrect) {
                              bgColor = 'bg-emerald-50';
                              borderColor = 'border-emerald-200';
                              textColor = 'text-emerald-700';
                              if (isSelected) {
                                icon = <CheckCircle size={16} className="text-emerald-500" />;
                                feedback = "Correct! Well done.";
                              } else {
                                feedback = "This was the correct answer.";
                              }
                            } else if (isSelected && !isCorrect) {
                              bgColor = 'bg-red-50';
                              borderColor = 'border-red-200';
                              textColor = 'text-red-700';
                              icon = <X size={16} className="text-red-500" />;
                              feedback = "Incorrect selection.";
                            }

                            return (
                              <div 
                                key={optIdx} 
                                className={`p-4 rounded-xl border-2 ${borderColor} ${bgColor} flex flex-col gap-1 transition-all`}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                                      isSelected || isCorrect ? 'bg-white' : 'bg-slate-100'
                                    }`}>
                                      {String.fromCharCode(65 + optIdx)}
                                    </div>
                                    <span className={`font-medium ${textColor}`}>{opt}</span>
                                  </div>
                                  {icon}
                                </div>
                                {feedback && (
                                  <p className={`text-[10px] font-medium mt-1 ${
                                    isCorrect ? 'text-emerald-600' : 'text-red-600'
                                  }`}>
                                    {feedback}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {ans.question_type === 'coding' && (
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Your Solution</p>
                          <pre className="p-4 bg-slate-900 text-slate-100 rounded-xl font-mono text-sm overflow-x-auto">
                            {ans.answer}
                          </pre>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-4">Correct Reference</p>
                          <pre className="p-4 bg-emerald-50 text-emerald-800 rounded-xl font-mono text-sm overflow-x-auto border border-emerald-100">
                            {ans.question_correct_answer}
                          </pre>
                        </div>
                      )}

                      <div className="flex items-center gap-4 pt-2 border-t border-slate-50">
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <Clock size={14} />
                          <span className="text-xs font-medium">Time spent: {Math.floor(ans.time_taken / 60)}m {ans.time_taken % 60}s</span>
                        </div>
                        <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          ans.is_correct ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {ans.is_correct ? 'Correct' : 'Incorrect'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-8 flex justify-center">
            <Button onClick={() => navigate('/dashboard')} className="px-12 py-4 rounded-2xl text-lg font-bold">
              Return to Dashboard
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  const currentQ = assessment.questions[currentQuestionIdx];
  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const rs = s % 60;
    return `${m}:${rs < 10 ? '0' : ''}${rs}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
            <BookOpen className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-slate-900">{assessment.title}</h1>
            <p className="text-xs text-slate-500">Question {currentQuestionIdx + 1} of {assessment.questions.length}</p>
          </div>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full font-mono font-bold ${timeLeft < 60 ? 'bg-red-50 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-700'}`}>
          <Clock size={18} />
          {formatTime(timeLeft)}
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={handlePrev} disabled={currentQuestionIdx === 0}>
            <ArrowLeft size={18} /> Previous
          </Button>
          <Button variant="secondary" onClick={handleNext} disabled={currentQuestionIdx === assessment.questions.length - 1}>
            Next <ArrowRight size={18} />
          </Button>
          <Button variant="danger" onClick={handleSubmit}>Finish Test</Button>
        </div>
      </header>

      <div className="flex-1 p-8 max-w-5xl mx-auto w-full">
        <Card className="p-8 min-h-[500px] flex flex-col">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <span className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded text-[10px] font-bold uppercase tracking-widest">
                {currentQ.type}
              </span>
              <span className="text-xs font-bold text-slate-400">{currentQ.points} Points</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 leading-relaxed">{currentQ.content}</h2>
          </div>

          <div className="flex-1">
            {currentQ.type === 'mcq' && (
              <div className="space-y-3">
                {JSON.parse(currentQ.options || '[]').map((opt: string, i: number) => (
                  <button
                    key={i}
                    onClick={() => {
                      const newAns = [...answers];
                      newAns[currentQuestionIdx].answer = opt;
                      setAnswers(newAns);
                    }}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center justify-between group ${
                      answers[currentQuestionIdx].answer === opt 
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700' 
                        : 'border-slate-100 hover:border-slate-200 text-slate-600'
                    }`}
                  >
                    <span className="font-medium">{opt}</span>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      answers[currentQuestionIdx].answer === opt ? 'border-indigo-600 bg-indigo-600' : 'border-slate-200'
                    }`}>
                      {answers[currentQuestionIdx].answer === opt && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {currentQ.type === 'coding' && (
              <div className="space-y-4">
                <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-800">
                  <div className="bg-slate-800 px-4 py-2 flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-400">solution.py</span>
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50" />
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/50" />
                    </div>
                  </div>
                  <Editor
                    value={answers[currentQuestionIdx].answer}
                    onValueChange={code => {
                      const newAns = [...answers];
                      newAns[currentQuestionIdx].answer = code;
                      setAnswers(newAns);
                    }}
                    highlight={code => highlight(code, languages.js, 'javascript')}
                    padding={20}
                    style={{
                      fontFamily: '"JetBrains Mono", monospace',
                      fontSize: 14,
                      minHeight: '300px',
                      color: '#e2e8f0'
                    }}
                    className="focus:outline-none"
                  />
                </div>
                <div className="p-4 bg-slate-100 rounded-lg">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-2">Output Console</p>
                  <p className="text-xs font-mono text-slate-400 italic">Run code to see output...</p>
                </div>
              </div>
            )}

            {currentQ.type === 'descriptive' && (
              <textarea
                className="w-full p-6 bg-white border-2 border-slate-100 rounded-2xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all h-64 text-slate-700 leading-relaxed"
                placeholder="Type your detailed answer here..."
                value={answers[currentQuestionIdx].answer}
                onChange={e => {
                  const newAns = [...answers];
                  newAns[currentQuestionIdx].answer = e.target.value;
                  setAnswers(newAns);
                }}
              />
            )}
          </div>

          <div className="mt-12 flex items-center justify-between pt-8 border-t border-slate-100">
            <Button 
              variant="secondary" 
              disabled={currentQuestionIdx === 0}
              onClick={handlePrev}
            >
              Previous
            </Button>
            <div className="flex gap-2">
              {assessment.questions.map((_: any, i: number) => (
                <div 
                  key={i} 
                  className={`w-2 h-2 rounded-full transition-all ${
                    i === currentQuestionIdx ? 'w-6 bg-indigo-600' : 
                    answers[i].answer ? 'bg-indigo-200' : 'bg-slate-200'
                  }`} 
                />
              ))}
            </div>
            {currentQuestionIdx === assessment.questions.length - 1 ? (
              <Button onClick={handleSubmit}>Submit Test</Button>
            ) : (
              <Button onClick={handleNext}>Next Question</Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

const ReportsPage = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState<any[]>([]);

  useEffect(() => {
    const url = user?.role === 'student' ? `/api/reports/student/${user.id}` : `/api/reports/assessment/1`; // Demo: just fetch for assessment 1
    fetch(url).then(res => res.json()).then(setReports);
  }, [user]);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Performance Reports</h1>
          <p className="text-slate-500">Track progress and assessment results.</p>
        </div>
        <Button variant="secondary" className="gap-2">
          <FileText size={18} /> Download CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {user?.role === 'student' ? 'Assessment' : 'Student'}
                </th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Score</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Time</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.map(r => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900">{user?.role === 'student' ? r.assessment_title : r.student_name}</p>
                    <p className="text-xs text-slate-500">{user?.role === 'student' ? 'Final Exam' : r.student_email}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`font-bold ${r.score > 7 ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {r.score} / 10
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600 text-sm">
                    {Math.floor(r.total_time / 60)}m {r.total_time % 60}s
                  </td>
                  <td className="px-6 py-4 text-slate-500 text-xs">
                    {new Date(r.submitted_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="font-bold text-slate-900 mb-4">Class Average</h3>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-bold text-indigo-600">82.4</span>
              <span className="text-slate-400 font-bold mb-1">/ 100</span>
            </div>
            <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
              <span className="text-emerald-500 font-bold">+4.2%</span> from last month
            </p>
          </Card>
          
          <Card className="p-6">
            <h3 className="font-bold text-slate-900 mb-4">Top Performers</h3>
            <div className="space-y-4">
              {[
                { name: 'Alice Student', score: '98%' },
                { name: 'Bob Smith', score: '95%' },
                { name: 'Charlie Brown', score: '92%' },
              ].map((p, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold">
                      #{i+1}
                    </div>
                    <span className="text-sm font-medium text-slate-700">{p.name}</span>
                  </div>
                  <span className="text-sm font-bold text-indigo-600">{p.score}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

// --- External Libraries (Simulated for this demo) ---
import { useParams } from 'react-router-dom';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism-tomorrow.css';
