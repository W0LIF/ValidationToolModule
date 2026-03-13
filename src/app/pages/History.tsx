import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { useAppContext } from '../context/AppContext';
import { toast } from 'sonner';
import { History as HistoryIcon, Eye, Trash2 } from 'lucide-react';

interface Session {
  id: string;
  date: string;
  sourceText: string;
  extractedTerms: any[];
  exercises: any[];
  validationMetrics: any;
  referenceTerms: string[];
}

export default function History() {
  const navigate = useNavigate();
  const { setSourceText, setExtractedTerms, setExercises, setValidationMetrics, setReferenceTerms } = useAppContext();
  const [sessions, setSessions] = useState<Session[]>([]);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = () => {
    try {
      const stored = localStorage.getItem('sessions');
      if (stored) {
        setSessions(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading sessions:', error);
    }
  };

  const saveSessions = (newSessions: Session[]) => {
    try {
      localStorage.setItem('sessions', JSON.stringify(newSessions));
      setSessions(newSessions);
    } catch (error) {
      console.error('Error saving sessions:', error);
      toast.error('Ошибка сохранения сессий');
    }
  };

  const handleViewSession = (session: Session) => {
    setSourceText(session.sourceText);
    setExtractedTerms(session.extractedTerms);
    setExercises(session.exercises);
    setValidationMetrics(session.validationMetrics);
    setReferenceTerms(session.referenceTerms);
    toast.success('Сессия загружена');
    navigate('/process'); // Или на подходящую страницу
  };

  const handleDeleteSession = (sessionId: string) => {
    const newSessions = sessions.filter(s => s.id !== sessionId);
    saveSessions(newSessions);
    toast.success('Сессия удалена');
  };

  const handleDeleteAll = () => {
    saveSessions([]);
    toast.success('Все сессии удалены');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('ru-RU');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">История запросов</h2>
          <p className="text-gray-600 mt-2">
            Просмотр и управление предыдущими анализами текста
          </p>
        </div>
        {sessions.length > 0 && (
          <Button variant="destructive" onClick={handleDeleteAll}>
            <Trash2 className="w-4 h-4 mr-2" />
            Удалить все
          </Button>
        )}
      </div>

      {sessions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <HistoryIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">История пуста</h3>
            <p className="text-gray-600">
              Завершите анализ текста, чтобы сохранить сессию в истории
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Сохраненные сессии</CardTitle>
            <CardDescription>
              Всего сессий: {sessions.length}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Дата</TableHead>
                  <TableHead>Терминов</TableHead>
                  <TableHead>Упражнений</TableHead>
                  <TableHead>F1-Score</TableHead>
                  <TableHead>Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sessions.map((session) => (
                  <TableRow key={session.id}>
                    <TableCell>{formatDate(session.date)}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{session.extractedTerms.length}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{session.exercises.length}</Badge>
                    </TableCell>
                    <TableCell>
                      {session.validationMetrics ? (
                        <Badge variant={session.validationMetrics.f1 > 0.8 ? 'default' : 'secondary'}>
                          {(session.validationMetrics.f1 * 100).toFixed(1)}%
                        </Badge>
                      ) : (
                        <Badge variant="outline">Н/Д</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleViewSession(session)}>
                          <Eye className="w-4 h-4 mr-1" />
                          Просмотр
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteSession(session.id)}>
                          <Trash2 className="w-4 h-4 mr-1" />
                          Удалить
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}