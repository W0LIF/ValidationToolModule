import { Outlet, Link, useLocation } from 'react-router';
import { AppProvider } from '../context/AppContext';
import { 
  FileText, 
  Cpu, 
  BookOpen, 
  CircleCheck, 
  Download,
  Home,
  History
} from 'lucide-react';

export default function Root() {
  const location = useLocation();
  
  const navItems = [
    { path: '/', label: 'Главная', icon: Home },
    { path: '/load', label: 'Загрузка', icon: FileText },
    { path: '/process', label: 'Обработка', icon: Cpu },
    { path: '/exercises', label: 'Упражнения', icon: BookOpen },
    { path: '/validate', label: 'Валидация', icon: CircleCheck },
    { path: '/export', label: 'Экспорт', icon: Download },
    { path: '/history', label: 'История', icon: History },
  ];
  
  return (
    <AppProvider>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <h1 className="text-2xl font-bold text-gray-900">
              Система анализа и валидации IT-терминологии
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Модульная платформа для обработки текста и генерации упражнений
            </p>
          </div>
        </header>
        
        {/* Navigation */}
        <nav className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex space-x-1 overflow-x-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`
                      flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors
                      ${isActive 
                        ? 'border-blue-500 text-blue-600' 
                        : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                      }
                    `}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
        
        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 py-8">
          <Outlet />
        </main>
        
        {/* Footer */}
        <footer className="bg-white border-t mt-auto">
          <div className="max-w-7xl mx-auto px-4 py-4 text-center text-sm text-gray-600">
            © 2026 Система валидации терминологии
          </div>
        </footer>
      </div>
    </AppProvider>
  );
}
