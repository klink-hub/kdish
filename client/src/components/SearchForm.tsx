import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Search } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export function SearchForm() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [drama, setDrama] = useState('');
  const [menu, setMenu] = useState('');

  const searchMutation = useMutation({
    mutationFn: async (data: { drama: string; menu: string; userId?: string }) => {
      return await apiRequest('POST', '/api/search', data);
    },
    onSuccess: () => {
      toast({
        title: t('form.searchButton'),
        description: `${drama} - ${menu}`,
      });
      // Here you could redirect to search results or trigger other actions
    },
    onError: (error) => {
      console.error('Search failed:', error);
      toast({
        title: t('error'),
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!drama.trim() || !menu.trim()) {
      toast({
        title: t('error'),
        description: 'Please fill in both fields',
        variant: 'destructive',
      });
      return;
    }

    searchMutation.mutate({ drama: drama.trim(), menu: menu.trim() });
  };

  return (
    <section className="mb-12">
      <Card className="shadow-lg border-gray-100">
        <CardContent className="p-8">
          <div className="max-w-2xl mx-auto">
            <h3 
              className="text-2xl font-bold text-gray-800 mb-6 text-center"
              data-testid="form-title"
            >
              {t('form.title')}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label 
                  htmlFor="drama"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  {t('form.dramaLabel')}
                </Label>
                <Input
                  id="drama"
                  type="text"
                  value={drama}
                  onChange={(e) => setDrama(e.target.value)}
                  placeholder={t('form.dramaPlaceholder')}
                  className="w-full focus:ring-2 focus:ring-red-600 focus:border-red-600"
                  data-testid="input-drama"
                />
              </div>
              
              <div>
                <Label 
                  htmlFor="menu"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  {t('form.menuLabel')}
                </Label>
                <Input
                  id="menu"
                  type="text"
                  value={menu}
                  onChange={(e) => setMenu(e.target.value)}
                  placeholder={t('form.menuPlaceholder')}
                  className="w-full focus:ring-2 focus:ring-red-600 focus:border-red-600"
                  data-testid="input-menu"
                />
              </div>
              
              <Button
                type="submit"
                disabled={searchMutation.isPending}
                className="w-full bg-red-600 text-white hover:bg-red-700 py-3"
                data-testid="button-search"
              >
                <Search className="w-4 h-4 mr-2" />
                {searchMutation.isPending ? t('loading') : t('form.searchButton')}
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
