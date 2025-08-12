import { Navigation } from '@/components/Navigation';
import { HeroSection } from '@/components/HeroSection';
import { SearchFormWithImage } from '@/components/SearchFormWithImage';
import { ActionCards } from '@/components/ActionCards';
import { BulletinBoards } from '@/components/BulletinBoards';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Home() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <HeroSection />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <SearchFormWithImage onSearchResults={(results) => {
          // Navigate to recipe page with all results (recipes, expressions, travel)
          const searchParams = new URLSearchParams({
            search: results.menu || '',
            drama: results.drama || '',
            hasResults: 'true'
          });
          
          // Add all result types to URL params for comprehensive display
          if (results.recipes) {
            searchParams.set('recipesData', JSON.stringify(results.recipes));
          }
          if (results.expressions) {
            searchParams.set('expressionsData', JSON.stringify(results.expressions));
          }
          if (results.travel) {
            searchParams.set('travelData', JSON.stringify(results.travel));
          }
          
          window.location.href = `/recipes?${searchParams.toString()}`;
        }} />
        <ActionCards />
        <BulletinBoards />
      </main>

      <footer className="bg-gray-800 text-white py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h5 className="text-lg font-bold mb-4">{t('footer.about')}</h5>
              <p className="text-gray-300">{t('footer.description')}</p>
            </div>
            <div>
              <h5 className="text-lg font-bold mb-4">{t('footer.contact')}</h5>
              <p className="text-gray-300">support@kdrama-culture.com</p>
            </div>
            <div>
              <h5 className="text-lg font-bold mb-4">{t('footer.social')}</h5>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-300 hover:text-white transition-colors">
                  Facebook
                </a>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">
                  Instagram
                </a>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">
                  YouTube
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
