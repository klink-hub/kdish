import { useEffect, useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Volume2, BookOpen, Heart } from 'lucide-react';

export default function ExpressionsPage() {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const search = urlParams.get('search');
    if (search) {
      setSearchTerm(decodeURIComponent(search));
    }
  }, []);

  const getExpressionData = (expressionName: string) => {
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
      },
      '고마워': {
        korean: '고마워',
        romanization: 'gomawo',
        meaning: 'Thank you (informal)',
        category: '감사 표현',
        level: '기초',
        usage: '친구나 가까운 사람에게 고마움을 표현할 때 사용합니다.',
        examples: [
          { korean: '정말 고마워!', english: 'Thank you so much!', romanization: 'jeongmal gomawo!' },
          { korean: '도와줘서 고마워.', english: 'Thank you for helping me.', romanization: 'dowajwoseo gomawo.' }
        ],
        relatedExpressions: ['감사해 (gamsa-hae) - Thank you', '고맙습니다 (gomapseumnida) - Thank you (formal)']
      },
      '화이팅': {
        korean: '화이팅',
        romanization: 'hwaiting',
        meaning: 'Fighting! / You can do it!',
        category: '응원 표현',
        level: '기초',
        usage: '누군가를 응원하거나 격려할 때 사용하는 표현입니다.',
        examples: [
          { korean: '시험 화이팅!', english: 'Good luck on your exam!', romanization: 'siheom hwaiting!' },
          { korean: '우리 화이팅!', english: 'Let\'s go! We can do this!', romanization: 'uri hwaiting!' }
        ],
        relatedExpressions: ['힘내 (himnae) - Cheer up', '잘 할 수 있어 (jal hal su isseo) - You can do well']
      },
      '미안해': {
        korean: '미안해',
        romanization: 'mian-hae',
        meaning: 'I\'m sorry (informal)',
        category: '사과 표현',
        level: '기초',
        usage: '친구나 가까운 사람에게 사과할 때 사용하는 표현입니다.',
        examples: [
          { korean: '정말 미안해.', english: 'I\'m really sorry.', romanization: 'jeongmal mian-hae.' },
          { korean: '늦어서 미안해.', english: 'Sorry I\'m late.', romanization: 'neujeoseo mian-hae.' }
        ],
        relatedExpressions: ['죄송해 (joesonghae) - I\'m sorry', '미안합니다 (mianhamnida) - I\'m sorry (formal)']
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
