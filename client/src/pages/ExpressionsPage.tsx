import { useEffect, useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageCircle, ArrowLeft, Volume2, Home } from 'lucide-react';
import { useLocation } from 'wouter';

export default function ExpressionsPage() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [expressions, setExpressions] = useState<any[]>([]);
  const [backParams, setBackParams] = useState<{
    drama: string;
    menu: string;
    hasResults: boolean;
  } | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const drama = urlParams.get('drama');
    const menu = urlParams.get('menu');
    const hasResults = urlParams.get('hasResults') === 'true';
    const itemData = urlParams.get('itemData');
    
    if (itemData) {
      const item = JSON.parse(decodeURIComponent(itemData));
      setExpressions([item]);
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

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Navigation Buttons */}
        <div className="mb-6 flex items-center space-x-4">
          <Button
            onClick={() => setLocation('/')}
            variant="outline"
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
            data-testid="button-home"
          >
            <Home className="w-4 h-4" />
            <span>홈으로 돌아가기</span>
          </Button>
          
          {backParams && (
            <Button
              onClick={handleBackToSearch}
              variant="outline"
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
              data-testid="button-back-to-search"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>검색 결과로 돌아가기</span>
            </Button>
          )}
          
          {backParams && (
            <p className="text-sm text-gray-500">
              검색어: "{backParams.drama}" × "{backParams.menu}"
            </p>
          )}
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-2xl">
              <MessageCircle className="text-blue-600 w-8 h-8 mr-3" />
              한글 표현
            </CardTitle>
          </CardHeader>
          <CardContent>
            {expressions.length > 0 ? (
              <div className="space-y-6">
                {expressions.map((expression, index) => (
                  <div key={index} className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">{expression.korean}</h3>
                        {expression.pronunciation && (
                          <div className="flex items-center space-x-2 mb-3">
                            <Volume2 className="w-4 h-4 text-blue-600" />
                            <span className="text-blue-600 font-medium">[{expression.pronunciation}]</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="bg-white p-4 rounded-lg border">
                        <h4 className="font-semibold text-gray-800 mb-2">의미</h4>
                        <p className="text-gray-700">{expression.meaning}</p>
                      </div>
                      
                      {expression.context && (
                        <div className="bg-white p-4 rounded-lg border">
                          <h4 className="font-semibold text-gray-800 mb-2">사용 상황</h4>
                          <p className="text-gray-700">{expression.context}</p>
                        </div>
                      )}
                      
                      {expression.example && (
                        <div className="bg-white p-4 rounded-lg border">
                          <h4 className="font-semibold text-gray-800 mb-2">예문</h4>
                          <p className="text-gray-700 italic">"{expression.example}"</p>
                        </div>
                      )}
                      
                      {expression.level && (
                        <div className="flex items-center space-x-2">
                          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                            난이도: {expression.level}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <MessageCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium mb-2">한글 표현이 없습니다</h3>
                <p>검색 결과에서 한글 표현을 선택하면 상세한 정보를 확인할 수 있습니다.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}