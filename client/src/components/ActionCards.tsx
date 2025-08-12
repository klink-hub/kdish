import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Utensils, MessageCircle, MapPin } from 'lucide-react';
import { Link } from 'wouter';
import { KoreanLearningModal } from '@/components/KoreanLearningModal';

const cards = [
  {
    key: 'recipe',
    icon: Utensils,
    image: 'https://images.unsplash.com/photo-1498654896293-37aacf113fd9?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=300',
    alt: 'Traditional Korean meal with various banchan',
    path: '/recipes'
  },
  {
    key: 'expressions',
    icon: MessageCircle,
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=300',
    alt: 'Korean calligraphy and traditional writing',
    path: '/expressions'
  },
  {
    key: 'travel',
    icon: MapPin,
    image: 'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=300',
    alt: 'Korean traditional village with hanbok-wearing people',
    path: '/travel'
  }
];

export function ActionCards() {
  const { t } = useLanguage();

  return (
    <section className="space-y-8 mb-12">
      {/* Korean Learning Modal */}
      <div className="flex justify-center">
        <div className="w-full max-w-sm">
          <KoreanLearningModal />
        </div>
      </div>

      {/* Original Action Cards */}
      <div className="grid md:grid-cols-3 gap-8">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card 
              key={card.key}
              className="overflow-hidden border-gray-100 hover:shadow-xl transition-shadow cursor-pointer"
              data-testid={`card-${card.key}`}
            >
              <img
                src={card.image}
                alt={card.alt}
                className="w-full h-48 object-cover"
              />
              <CardContent className="p-6">
                <div className="flex items-center mb-3">
                  <Icon className="text-red-600 w-6 h-6 mr-3" />
                  <h4 className="text-xl font-bold text-gray-800">
                    {t(`cards.${card.key}.title`)}
                  </h4>
                </div>
                <p className="text-gray-600 mb-4">
                  {t(`cards.${card.key}.description`)}
                </p>
                <Link href={card.path}>
                  <Button 
                    className="bg-red-600 text-white hover:bg-red-700 w-full"
                    data-testid={`button-${card.key}`}
                  >
                    {t(`cards.${card.key}.button`)}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
