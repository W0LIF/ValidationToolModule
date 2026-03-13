import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAppContext } from '../context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { extractTerms, findContexts } from '../utils/textAnalysis';
import { toast } from 'sonner';
import { Search, Cpu, ArrowRight, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function TextProcessor() {
  const navigate = useNavigate();
  const { sourceText, extractedTerms, setExtractedTerms } = useAppContext();
  const [processing, setProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTerm, setSelectedTerm] = useState<string | null>(null);
  
  useEffect(() => {
    if (!sourceText) {
      toast.error('Сначала загрузите текст');
      navigate('/load');
    }
  }, [sourceText, navigate]);
  
  const handleProcess = async () => {
    setProcessing(true);
    
    try {
      const terms = await extractTerms(sourceText);
      setExtractedTerms(terms);
      toast.success(`Извлечено ${terms.length} терминов`);
    } catch (error) {
      toast.error('Ошибка обработки текста');
      console.error(error);
    } finally {
      setProcessing(false);
    }
  };
  
  const filteredTerms = extractedTerms.filter(term =>
    term.term.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const chartData = extractedTerms.slice(0, 10).map(term => ({
    name: term.term.substring(0, 15),
    frequency: term.frequency,
    relevance: (term.relevance || 0) * 100,
  }));
  
  const getRelevanceColor = (relevance: number = 0) => {
    if (relevance >= 0.8) return 'bg-green-500';
    if (relevance >= 0.5) return 'bg-yellow-500';
    return 'bg-gray-500';
  };
  
  const getRelevanceLabel = (relevance: number = 0) => {
    if (relevance >= 0.8) return 'Высокая';
    if (relevance >= 0.5) return 'Средняя';
    return 'Низкая';
  };
  
  if (!sourceText) {
    return null;
  }
  
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Обработка текста</h2>
        <p className="text-gray-600 mt-2">
          Извлечение ключевых терминов с частотным анализом и определением релевантности
        </p>
      </div>
      
      {/* Source Text Info */}
      <Card>
        <CardHeader>
          <CardTitle>Исходный текст</CardTitle>
          <CardDescription>
            Символов: {sourceText.length} | Слов: {sourceText.split(/\s+/).length}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-50 p-4 rounded-lg max-h-40 overflow-y-auto">
            <p className="text-sm text-gray-700">{sourceText.substring(0, 500)}...</p>
          </div>
        </CardContent>
      </Card>
      
      {/* Processing Controls */}
      {extractedTerms.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Cpu className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Начните обработку</h3>
            <p className="text-gray-600 mb-6">
              Система проанализирует текст и извлечет ключевые IT-термины
            </p>
            <Button onClick={handleProcess} disabled={processing} size="lg">
              {processing ? (
                <>
                  <Cpu className="w-4 h-4 mr-2 animate-pulse" />
                  Обработка...
                </>
              ) : (
                <>
                  <Cpu className="w-4 h-4 mr-2" />
                  Обработать текст
                </>
              )}
            </Button>
            {processing && (
              <div className="mt-6 max-w-md mx-auto">
                <Progress value={66} className="h-2" />
                <p className="text-sm text-gray-500 mt-2">Анализ терминов...</p>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Results Summary */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Всего терминов
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{extractedTerms.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Высокая релевантность
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  {extractedTerms.filter(t => (t.relevance || 0) >= 0.8).length}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Средняя частота
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">
                  {(extractedTerms.reduce((sum, t) => sum + t.frequency, 0) / extractedTerms.length).toFixed(1)}
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Charts */}
          <Card>
            <CardHeader>
              <CardTitle>Топ-10 терминов по частоте</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="frequency" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          
          {/* Terms List */}
          <Card>
            <CardHeader>
              <CardTitle>Извлеченные термины</CardTitle>
              <CardDescription>
                Нажмите на термин для просмотра контекста
              </CardDescription>
              <div className="relative mt-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Поиск термина..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredTerms.map((term, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                    onClick={() => setSelectedTerm(selectedTerm === term.term ? null : term.term)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{term.term}</span>
                        <Badge variant="secondary">
                          {term.frequency}x
                        </Badge>
                        <div className={`w-2 h-2 rounded-full ${getRelevanceColor(term.relevance)}`} />
                        <span className="text-xs text-gray-600">
                          {getRelevanceLabel(term.relevance)}
                        </span>
                      </div>
                      {selectedTerm === term.term && term.contexts.length > 0 && (
                        <div className="mt-2 p-3 bg-white rounded border border-gray-200">
                          <div className="text-sm font-semibold text-gray-700 mb-2">Контексты:</div>
                          {term.contexts.map((context, idx) => (
                            <p key={idx} className="text-sm text-gray-600 italic mb-1">
                              "{context}"
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 flex gap-3">
                <Button onClick={handleProcess} variant="outline">
                  <Cpu className="w-4 h-4 mr-2" />
                  Переобработать
                </Button>
                <Button onClick={() => navigate('/exercises')}>
                  Создать упражнения
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
      
      {extractedTerms.length > 0 && (
        <Card className="bg-green-50 border-green-200">
          <CardContent className="py-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-green-800">
              <strong>Готово!</strong> Термины успешно извлечены. Теперь вы можете перейти к 
              генерации упражнений или валидации результатов.
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
