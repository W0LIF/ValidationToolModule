import { useNavigate } from 'react-router';
import { useAppContext } from '../context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { exportToJSON, exportToText, downloadFile } from '../utils/exportUtils';
import { toast } from 'sonner';
import { Download, FileJson, FileText, BarChart3, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function Export() {
  const navigate = useNavigate();
  const { sourceText, extractedTerms, exercises, validationMetrics, referenceTerms } = useAppContext();
  
  const hasData = extractedTerms.length > 0;
  
  const saveSession = () => {
    const session = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      sourceText,
      extractedTerms,
      exercises,
      validationMetrics,
      referenceTerms,
    };
    
    try {
      const stored = localStorage.getItem('sessions');
      const sessions = stored ? JSON.parse(stored) : [];
      sessions.push(session);
      localStorage.setItem('sessions', JSON.stringify(sessions));
    } catch (error) {
      console.error('Error saving session:', error);
    }
  };
  
  const handleExportJSON = () => {
    const data = {
      sourceText: sourceText.substring(0, 1000),
      terms: extractedTerms,
      exercises,
      metrics: validationMetrics,
      referenceTerms,
      exportDate: new Date().toISOString(),
    };
    
    const json = exportToJSON(data);
    downloadFile(json, `analysis-report-${Date.now()}.json`, 'application/json');
    toast.success('JSON файл загружен');
    saveSession();
  };
  
  const handleExportText = () => {
    const data = {
      sourceText,
      terms: extractedTerms,
      exercises,
      metrics: validationMetrics,
      referenceTerms,
    };
    
    const text = exportToText(data);
    downloadFile(text, `analysis-report-${Date.now()}.txt`, 'text/plain');
    toast.success('TXT файл загружен');
    saveSession();
  };
  
  const handleExportVisual = () => {
    toast.info('Визуальные отчеты можно экспортировать с помощью скриншотов страницы');
  };
  
  const chartData = extractedTerms.slice(0, 15).map(term => ({
    name: term.term.substring(0, 12),
    frequency: term.frequency,
    relevance: (term.relevance || 0) * 10,
  }));
  
  if (!hasData) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="py-12 text-center">
            <AlertCircle className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Нет данных для экспорта</h3>
            <p className="text-gray-600 mb-6">
              Сначала загрузите и обработайте текст
            </p>
            <Button onClick={() => navigate('/load')}>
              Перейти к загрузке текста
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Экспорт результатов</h2>
        <p className="text-gray-600 mt-2">
          Сохраните результаты анализа в различных форматах
        </p>
      </div>
      
      {/* Summary */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Извлечено терминов
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{extractedTerms.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Создано упражнений
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{exercises.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              F1 Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {validationMetrics ? `${(validationMetrics.f1 * 100).toFixed(1)}%` : 'N/A'}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Символов текста
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">
              {sourceText.length.toLocaleString()}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Export Options */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
              <FileJson className="w-6 h-6 text-blue-600" />
            </div>
            <CardTitle>JSON формат</CardTitle>
            <CardDescription>
              Структурированные данные для дальнейшей обработки и интеграции
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleExportJSON} className="w-full">
              <Download className="w-4 h-4 mr-2" />
              Экспортировать JSON
            </Button>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center mb-4">
              <FileText className="w-6 h-6 text-green-600" />
            </div>
            <CardTitle>Текстовый формат</CardTitle>
            <CardDescription>
              Читаемый отчет для печати и документирования результатов
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleExportText} className="w-full">
              <Download className="w-4 h-4 mr-2" />
              Экспортировать TXT
            </Button>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center mb-4">
              <BarChart3 className="w-6 h-6 text-purple-600" />
            </div>
            <CardTitle>Визуальный отчет</CardTitle>
            <CardDescription>
              Графики и диаграммы для презентации результатов
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleExportVisual} variant="outline" className="w-full">
              <Download className="w-4 h-4 mr-2" />
              Скриншот страницы
            </Button>
          </CardContent>
        </Card>
      </div>
      
      {/* Visual Reports Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Предварительный просмотр визуальных отчетов</CardTitle>
          <CardDescription>
            Графическое представление результатов анализа
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Frequency Chart */}
          <div>
            <h4 className="font-semibold mb-4">Частота терминов (Топ-15)</h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="frequency" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          {/* Relevance Chart */}
          <div>
            <h4 className="font-semibold mb-4">Релевантность терминов</h4>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="relevance" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
      
      {/* Data Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Предварительный просмотр данных</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-50 p-4 rounded-lg max-h-96 overflow-y-auto">
            <pre className="text-xs text-gray-700 whitespace-pre-wrap">
              {JSON.stringify(
                {
                  summary: {
                    totalTerms: extractedTerms.length,
                    totalExercises: exercises.length,
                    hasValidation: !!validationMetrics,
                  },
                  topTerms: extractedTerms.slice(0, 5).map(t => ({
                    term: t.term,
                    frequency: t.frequency,
                    relevance: t.relevance,
                  })),
                  metrics: validationMetrics,
                },
                null,
                2
              )}
            </pre>
          </div>
        </CardContent>
      </Card>
      
      <Card className="bg-green-50 border-green-200">
        <CardContent className="py-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-green-800">
            <strong>Совет:</strong> JSON формат идеально подходит для импорта в другие системы, 
            а текстовый формат удобен для документации и отчетов.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
