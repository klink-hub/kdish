import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Utensils, MessageCircle, MapPin, Clock, Users, ExternalLink } from 'lucide-react';

interface SearchResultsProps {
  results: {
    drama: string;
    menu: string;
    recipes?: any[];
    expressions?: any[];
    travel?: any[];
  };
}

export function SearchResults({ results }: SearchResultsProps) {
  const openInNewTab = (type: string, item?: any) => {
    const params = new URLSearchParams({
      search: results.menu,
      drama: results.drama,
      hasResults: 'true',
      type: type
    });
    
    if (item) {
      params.set('itemData', JSON.stringify(item));
    }
    
    window.open(`/${type}?${params.toString()}`, '_blank');
  };

  return (
    <div className="mt-8 space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">검색 결과</h2>
        <p className="text-gray-600">"{results.drama}" × "{results.menu}"</p>
      </div>
      
      {/* 레시피 섹션 */}
      {results.recipes && results.recipes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <Utensils className="text-red-600 w-6 h-6 mr-3" />
                <span>레시피 ({results.recipes.length}개)</span>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => openInNewTab('recipes')}
                className="flex items-center space-x-2"
              >
                <span>전체보기</span>
                <ExternalLink className="w-4 h-4" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.recipes.slice(0, 3).map((recipe: any, index: number) => (
                <div 
                  key={index} 
                  className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => openInNewTab('recipes', recipe)}
                >
                  <h4 className="font-medium text-gray-900 mb-2">{recipe.name}</h4>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{recipe.description}</p>
                  <div className="flex items-center text-xs text-gray-500 space-x-4">
                    <span className="flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {recipe.time || '30분'}
                    </span>
                    <span className="flex items-center">
                      <Users className="w-3 h-3 mr-1" />
                      {recipe.serves || '2-3인분'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* 한글 표현 섹션 */}
      {results.expressions && results.expressions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <MessageCircle className="text-blue-600 w-6 h-6 mr-3" />
                <span>한글 표현 ({results.expressions.length}개)</span>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => openInNewTab('expressions')}
                className="flex items-center space-x-2"
              >
                <span>전체보기</span>
                <ExternalLink className="w-4 h-4" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {results.expressions.slice(0, 4).map((expression: any, index: number) => (
                <div 
                  key={index} 
                  className="border rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => openInNewTab('expressions', expression)}
                >
                  <h4 className="font-medium text-gray-900 mb-2">{expression.korean}</h4>
                  <p className="text-sm text-gray-600 mb-2">{expression.meaning}</p>
                  {expression.pronunciation && (
                    <p className="text-xs text-blue-600 italic">[{expression.pronunciation}]</p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* 여행지 섹션 */}
      {results.travel && results.travel.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <MapPin className="text-green-600 w-6 h-6 mr-3" />
                <span>여행지 및 촬영지 ({results.travel.length}개)</span>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => openInNewTab('travel')}
                className="flex items-center space-x-2"
              >
                <span>전체보기</span>
                <ExternalLink className="w-4 h-4" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.travel.slice(0, 3).map((location: any, index: number) => (
                <div 
                  key={index} 
                  className="border rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => openInNewTab('travel', location)}
                >
                  <h4 className="font-medium text-gray-900 mb-2">{location.name}</h4>
                  <p className="text-sm text-gray-600 mb-2">{location.description}</p>
                  {location.address && (
                    <p className="text-xs text-gray-500">주소: {location.address}</p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}