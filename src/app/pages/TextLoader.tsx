import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAppContext } from '../context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { toast } from 'sonner';
import { parseFile, fetchTextFromUrl } from '../utils/fileParser';
import { Upload, Link as LinkIcon, Type, Loader2 } from 'lucide-react';

export default function TextLoader() {
  const navigate = useNavigate();
  const { setSourceText } = useAppContext();
  const [manualText, setManualText] = useState('');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  
  const handleManualSubmit = () => {
    if (!manualText.trim()) {
      toast.error('Введите текст');
      return;
    }
    
    setSourceText(manualText);
    toast.success('Текст успешно загружен');
    navigate('/process');
  };
  
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    setLoading(true);
    try {
      const text = await parseFile(file);
      setSourceText(text);
      toast.success(`Файл "${file.name}" успешно загружен`);
      navigate('/process');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Ошибка загрузки файла');
    } finally {
      setLoading(false);
    }
  };
  
  const handleUrlSubmit = async () => {
    if (!url.trim()) {
      toast.error('Введите URL');
      return;
    }
    
    setLoading(true);
    try {
      const text = await fetchTextFromUrl(url);
      setSourceText(text);
      toast.success('Текст успешно загружен по URL');
      navigate('/process');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Ошибка загрузки по URL');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Загрузка текста</h2>
        <p className="text-gray-600 mt-2">
          Выберите способ загрузки исходного текста для анализа
        </p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Источники текста</CardTitle>
          <CardDescription>
            Поддерживаются форматы: TXT, PDF, DOCX
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="manual" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="manual">
                <Type className="w-4 h-4 mr-2" />
                Ручной ввод
              </TabsTrigger>
              <TabsTrigger value="file">
                <Upload className="w-4 h-4 mr-2" />
                Файл
              </TabsTrigger>
              <TabsTrigger value="url">
                <LinkIcon className="w-4 h-4 mr-2" />
                URL
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="manual" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="manual-text">Введите текст</Label>
                <Textarea
                  id="manual-text"
                  placeholder="Вставьте ваш текст здесь..."
                  className="min-h-[300px]"
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                />
              </div>
              <Button onClick={handleManualSubmit} disabled={loading}>
                Загрузить текст
              </Button>
            </TabsContent>
            
            <TabsContent value="file" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="file-upload">Выберите файл</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
                  <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <Input
                    id="file-upload"
                    type="file"
                    accept=".txt,.pdf,.docx"
                    onChange={handleFileUpload}
                    disabled={loading}
                    className="max-w-xs mx-auto"
                  />
                  <p className="text-sm text-gray-600 mt-2">
                    TXT, PDF или DOCX файлы до 10MB
                  </p>
                </div>
              </div>
              {loading && (
                <div className="flex items-center justify-center gap-2 text-blue-600">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Обработка файла...</span>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="url" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="url-input">URL адрес</Label>
                <Input
                  id="url-input"
                  type="url"
                  placeholder="https://example.com/text.txt"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={loading}
                />
                <p className="text-sm text-gray-500">
                  Введите прямую ссылку на текстовый файл
                </p>
              </div>
              <Button onClick={handleUrlSubmit} disabled={loading}>
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Загрузить по URL
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900">Примеры использования</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-blue-800 space-y-2">
          <p>• Вставьте текст статьи об IT-технологиях для анализа терминологии</p>
          <p>• Загрузите PDF с технической документацией</p>
          <p>• Импортируйте DOCX файл с учебными материалами</p>
        </CardContent>
      </Card>
    </div>
  );
}
