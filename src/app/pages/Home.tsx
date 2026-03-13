import { Link } from 'react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { 
  FileText, 
  Cpu, 
  BookOpen, 
  CircleCheck, 
  Download,
  ArrowRight
} from 'lucide-react';

export default function Home() {
  const modules = [
    {
      title: 'Загрузка текста',
      description: 'Импорт текста из различных источников: файлы, URL, ручной ввод',
      icon: FileText,
      link: '/load',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Обработка текста',
      description: 'Извлечение ключевых терминов с частотным анализом и определением релевантности',
      icon: Cpu,
      link: '/process',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Генерация упражнений',
      description: 'Создание тестов: заполнение пропусков, сопоставление, множественный выбор',
      icon: BookOpen,
      link: '/exercises',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Валидация',
      description: 'Сравнение с эталонными списками и расчет метрик качества (Precision, Recall, F1)',
      icon: CircleCheck,
      link: '/validate',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: 'Экспорт результатов',
      description: 'Сохранение отчетов в форматах JSON, TXT с визуализацией данных',
      icon: Download,
      link: '/export',
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
    },
  ];
  
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-bold text-gray-900">
          Добро пожаловать в систему анализа текста
        </h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Мощный инструмент для извлечения, анализа и валидации IT-терминологии 
          с автоматической генерацией обучающих материалов
        </p>
      </div>
      
      {/* Features Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((module) => {
          const Icon = module.icon;
          
          return (
            <Card key={module.link} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className={`w-12 h-12 rounded-lg ${module.bgColor} flex items-center justify-center mb-4`}>
                  <Icon className={`w-6 h-6 ${module.color}`} />
                </div>
                <CardTitle>{module.title}</CardTitle>
                <CardDescription>{module.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Link to={module.link}>
                  <Button className="w-full">
                    Перейти
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          );
        })}
      </div>
      
      {/* Quick Stats */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardHeader>
          <CardTitle>Возможности системы</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">3</div>
              <div className="text-sm text-gray-600">Формата файлов</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">100+</div>
              <div className="text-sm text-gray-600">IT-терминов в базе</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">3</div>
              <div className="text-sm text-gray-600">Типа упражнений</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600">6</div>
              <div className="text-sm text-gray-600">Метрик качества</div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Getting Started */}
      <Card>
        <CardHeader>
          <CardTitle>Быстрый старт</CardTitle>
          <CardDescription>Начните работу за 3 простых шага</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="space-y-4">
            <li className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <div className="font-semibold">Загрузите текст</div>
                <div className="text-sm text-gray-600">
                  Вставьте текст вручную, загрузите файл (TXT, PDF, DOCX) или импортируйте по URL
                </div>
              </div>
            </li>
            <li className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <div className="font-semibold">Обработайте и проанализируйте</div>
                <div className="text-sm text-gray-600">
                  Система автоматически извлечет термины, определит их частоту и релевантность для IT
                </div>
              </div>
            </li>
            <li className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <div className="font-semibold">Генерируйте упражнения и экспортируйте</div>
                <div className="text-sm text-gray-600">
                  Создавайте обучающие материалы и экспортируйте результаты в нужном формате
                </div>
              </div>
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
