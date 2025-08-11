import { useLanguage } from '@/contexts/LanguageContext';

export function HeroSection() {
  const { t } = useLanguage();

  return (
    <section className="relative h-96 overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1920&h=800')`
        }}
      />
      <div className="absolute inset-0 bg-black bg-opacity-40" />
      
      <div className="relative z-10 flex items-center justify-center h-full">
        <div className="text-center text-white px-4">
          <h2 
            className="text-4xl md:text-6xl font-bold mb-4 leading-tight"
            data-testid="hero-title"
          >
            {t('hero.title')}
          </h2>
          <p 
            className="text-lg md:text-xl mb-8 max-w-2xl mx-auto"
            data-testid="hero-subtitle"
          >
            {t('hero.subtitle')}
          </p>
        </div>
      </div>
    </section>
  );
}
