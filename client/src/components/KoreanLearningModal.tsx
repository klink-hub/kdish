import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Volume2, BookOpen, Loader2 } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface KoreanExpression {
  korean: string;
  meaning: string;
  pronunciation: string;
  level: string;
  category: string;
  usage_context: string;
  example_situation: string;
}

export function KoreanLearningModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState('intermediate');
  const [expressions, setExpressions] = useState<KoreanExpression[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateExpressions = async () => {
    if (!topic.trim()) {
      setError('주제를 입력해주세요');
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const response = await apiRequest('/api/korean-expressions', {
        method: 'POST',
        body: JSON.stringify({
          topic: topic.trim(),
          level
        }),
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.success) {
        setExpressions(response.expressions);
      } else {
        setError(response.error || '표현 생성에 실패했습니다');
      }
    } catch (err) {
      console.error('Error generating expressions:', err);
      setError('표현 생성 중 오류가 발생했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getLevelText = (level: string) => {
    switch (level) {
      case 'beginner': return '초급';
      case 'intermediate': return '중급';
      case 'advanced': return '고급';
      default: return level;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardHeader className="text-center">
            <MessageSquare className="h-12 w-12 mx-auto text-purple-600 mb-4" />
            <CardTitle className="text-xl">한글 학습</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 text-center">
              AI로 생성된 실용적인 한글 표현을 학습하세요
            </p>
          </CardContent>
        </Card>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-6 w-6" />
            한글 학습 표현 생성기
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">학습 주제</label>
              <Input
                placeholder="예: 음식, 드라마, 일상 대화, 감정 표현"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                data-testid="input-topic"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">난이도</label>
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger data-testid="select-level">
                  <SelectValue placeholder="난이도 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">초급 (Beginner)</SelectItem>
                  <SelectItem value="intermediate">중급 (Intermediate)</SelectItem>
                  <SelectItem value="advanced">고급 (Advanced)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button 
            onClick={handleGenerateExpressions}
            disabled={isLoading || !topic.trim()}
            className="w-full"
            data-testid="button-generate"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                표현 생성 중...
              </>
            ) : (
              <>
                <MessageSquare className="h-4 w-4 mr-2" />
                한글 표현 생성하기
              </>
            )}
          </Button>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4" data-testid="error-message">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {expressions.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">생성된 한글 표현</h3>
              <div className="grid gap-4">
                {expressions.map((expr, index) => (
                  <Card key={index} className="border-l-4 border-l-purple-500" data-testid={`expression-card-${index}`}>
                    <CardContent className="pt-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="text-2xl font-bold text-purple-700 mb-1" data-testid={`korean-text-${index}`}>
                              {expr.korean}
                            </div>
                            <div className="text-lg text-gray-600 mb-1" data-testid={`meaning-text-${index}`}>
                              {expr.meaning}
                            </div>
                            <div className="text-sm text-gray-500 font-mono" data-testid={`pronunciation-text-${index}`}>
                              [{expr.pronunciation}]
                            </div>
                          </div>
                          <Badge className={getLevelColor(expr.level)} data-testid={`level-badge-${index}`}>
                            {getLevelText(expr.level)}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium text-gray-700">카테고리:</span>
                            <span className="ml-2 text-gray-600" data-testid={`category-text-${index}`}>{expr.category}</span>
                          </div>
                          <div>
                            <span className="font-medium text-gray-700">사용 상황:</span>
                            <span className="ml-2 text-gray-600" data-testid={`context-text-${index}`}>{expr.usage_context}</span>
                          </div>
                        </div>
                        
                        <div className="bg-gray-50 rounded-lg p-3">
                          <span className="font-medium text-gray-700">예시 상황:</span>
                          <p className="text-gray-600 mt-1" data-testid={`situation-text-${index}`}>{expr.example_situation}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}