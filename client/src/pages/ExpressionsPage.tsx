import { useEffect, useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MessageCircle, Volume2, BookOpen, Heart, ArrowLeft } from 'lucide-react';
import { useLocation } from 'wouter';

export default function ExpressionsPage() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [backParams, setBackParams] = useState<{
    drama: string;
    menu: string;
    hasResults: boolean;
  } | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const search = urlParams.get('search');
    const drama = urlParams.get('drama');
    const menu = urlParams.get('menu');
    const hasResults = urlParams.get('hasResults') === 'true';
    
    if (search) {
      setSearchTerm(decodeURIComponent(search));
    }
    
    if (drama && menu) {
      setBackParams({
        drama: decodeURIComponent(drama),
        menu: decodeURIComponent(menu),
        hasResults
      });
    }
  }, []);

  const handleBackToSearch = () => {
    if (backParams) {
      const params = new URLSearchParams({
        drama: backParams.drama,
        menu: backParams.menu,
        showResults: backParams.hasResults.toString()
      });
      setLocation(`/?${params.toString()}`);
    } else {
      setLocation('/');
    }
  };

  const getExpressionData = (expressionName: string) => {
    // Check if it's a drama-related expression search
    if (expressionName.includes('드라마') && expressionName.includes('표현')) {
      const dramaName = expressionName.replace('"', '').replace('" 드라마 속 표현', '').replace('에서 나온 한글 표현', '').replace('드라마 "', '').replace('" 명대사', '');
      return {
        korean: `${dramaName} 드라마 속 표현`,
        romanization: 'drama sogui pyohyeon',
        meaning: `Drama expressions from ${dramaName}`,
        category: '드라마 표현',
        level: '중급',
        usage: `"${dramaName}" 드라마에서 자주 사용되는 한국어 표현들입니다. 일상 대화에서도 활용할 수 있습니다.`,
        examples: [
          { korean: '괜찮아요?', english: 'Are you okay?', romanization: 'gwaenchanayo?' },
          { korean: '정말요?', english: 'Really?', romanization: 'jeongmallyo?' },
          { korean: '고생하셨어요.', english: 'You worked hard.', romanization: 'gosaeng-hasyeosseoyo.' },
          { korean: '잠깐만요.', english: 'Wait a moment.', romanization: 'jamkkanmanyo.' }
        ],
        relatedExpressions: [
          '어떻게 지내세요? (eotteoke jinaeseseyo) - How are you doing?',
          '수고하세요 (sugohaseyo) - Take care / Good work',
          '안녕히 가세요 (annyeonghi gaseyo) - Goodbye (to someone leaving)'
        ]
      };
    }

    // Default expression data
    const expressions: Record<string, any> = {
      '사랑해': {
        korean: '사랑해',
        romanization: 'sarang-hae',
        meaning: 'I love you',
        category: '감정 표현',
        level: '기초',
        usage: '가족이나 연인에게 사용하는 가장 기본적인 사랑 표현입니다.',
        examples: [
          { korean: '나는 너를 사랑해.', english: 'I love you.', romanization: 'naneun neoreul sarang-hae.' },
          { korean: '정말 사랑해.', english: 'I really love you.', romanization: 'jeongmal sarang-hae.' }
        ],
        relatedExpressions: ['좋아해 (joa-hae) - I like you', '보고 싶어 (bogo sipeo) - I miss you']
      }
    };

    return expressions[expressionName] || {
      korean: expressionName,
      romanization: '(romanization)',
      meaning: `${expressionName}의 뜻과 사용법`,
      category: '한국어 표현',
      level: '중급',
      usage: '이 표현의 사용법과 상황에 대해 설명드립니다.',
      examples: [
        { korean: expressionName, english: 'English translation', romanization: 'romanization' }
      ],
      relatedExpressions: ['관련 표현들을 여기에 나열합니다.']
    };
  };

  const expression = searchTerm ? getExpressionData(searchTerm) : null;

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Back to Search Button */}
        {backParams && (
          <div className="mb-6">
            <Button
              onClick={handleBackToSearch}
              variant="outline"
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
              data-testid="button-back-to-search"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>검색 결과로 돌아가기</span>
            </Button>
            <p className="text-sm text-gray-500 mt-2">
              검색어: "{backParams.drama}" × "{backParams.menu}"
            </p>
          </div>
        )}
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-2xl">
              <MessageCircle className="text-red-600 w-8 h-8 mr-3" />
              {searchTerm ? expression?.korean : t('cards.expressions.title')}
            </CardTitle>
            {searchTerm && (
              <Badge variant="secondary" className="w-fit mt-2">
                검색 결과에서 선택된 한국어 표현
              </Badge>
            )}
          </CardHeader>
          <CardContent>
            {expression ? (
              <div className="space-y-6">
                <div className="bg-red-50 p-6 rounded-lg">
                  <div className="text-center space-y-2">
                    <h2 className="text-3xl font-bold text-red-600">{expression.korean}</h2>
                    <p className="text-lg text-gray-600">{expression.romanization}</p>
                    <p className="text-xl font-medium text-gray-800">"{expression.meaning}"</p>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <BookOpen className="w-4 h-4 mr-2" />
                    카테고리: {expression.category}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Volume2 className="w-4 h-4 mr-2" />
                    수준: {expression.level}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-red-600">사용법</h3>
                  <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{expression.usage}</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-red-600">예문</h3>
                  <div className="space-y-4">
                    {expression.examples.map((example: any, index: number) => (
                      <div key={index} className="bg-white border border-gray-200 p-4 rounded-lg">
                        <p className="text-lg font-medium text-gray-800 mb-1">{example.korean}</p>
                        <p className="text-sm text-gray-500 mb-1">{example.romanization}</p>
                        <p className="text-gray-600">{example.english}</p>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-red-600">관련 표현</h3>
                  <div className="flex flex-wrap gap-2">
                    {expression.relatedExpressions.map((related: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-sm">
                        {related}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-gray-600 mb-6">
                  {t('cards.expressions.description')}
                </p>
                
                <div className="text-center py-12 text-gray-500">
                  <p>검색 결과에서 한국어 표현을 선택하면 자세한 의미와 사용법을 확인할 수 있습니다.</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
