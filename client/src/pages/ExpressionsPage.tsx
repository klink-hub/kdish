import { Navigation } from '@/components/Navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageCircle } from 'lucide-react';

export default function ExpressionsPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-2xl">
              <MessageCircle className="text-red-600 w-8 h-8 mr-3" />
              {t('cards.expressions.title')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-6">
              {t('cards.expressions.description')}
            </p>
            
            <div className="text-center py-12 text-gray-500">
              <p>Korean expressions content will be implemented here based on search results</p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
