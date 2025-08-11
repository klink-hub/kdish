import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Utensils, MessageCircle, MapPin, Plus, MessageSquare } from 'lucide-react';
import { Link } from 'wouter';
import type { Post } from '@shared/schema';

const categories = [
  { key: 'recipe', icon: Utensils, bg: 'bg-orange-50' },
  { key: 'expression', icon: MessageCircle, bg: 'bg-blue-50' },
  { key: 'travel', icon: MapPin, bg: 'bg-green-50' }
];

function BoardCard({ category }: { category: typeof categories[0] }) {
  const { t } = useLanguage();
  const Icon = category.icon;

  const { data: posts, isLoading } = useQuery<Post[]>({
    queryKey: ['/api/posts', category.key],
    queryFn: async () => {
      const response = await fetch(`/api/posts?category=${category.key}`);
      if (!response.ok) throw new Error('Failed to fetch posts');
      return response.json();
    },
  });

  return (
    <Card className="border-gray-100">
      <CardHeader className={`${category.bg} p-6 rounded-t-2xl`}>
        <div className="flex items-center justify-between">
          <h4 className="text-xl font-bold text-gray-800 flex items-center">
            <Icon className="text-red-600 w-6 h-6 mr-3" />
            {t(`boards.${category.key}.title`)}
          </h4>
          <Link href={`/boards/${category.key}/new`}>
            <Button
              size="sm"
              className="bg-red-600 text-white hover:bg-red-700"
              data-testid={`button-write-${category.key}`}
            >
              <Plus className="w-4 h-4 mr-1" />
              {t('boards.writePost')}
            </Button>
          </Link>
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="border-b border-gray-200 pb-4">
                <Skeleton className="h-5 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full mb-2" />
                <div className="flex justify-between">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : posts && posts.length > 0 ? (
          <div className="space-y-4">
            {posts.slice(0, 3).map((post) => (
              <Link key={post.id} href={`/boards/${category.key}/${post.id}`}>
                <div 
                  className="border-b border-gray-200 pb-4 hover:bg-gray-50 p-2 rounded cursor-pointer transition-colors"
                  data-testid={`post-${post.id}`}
                >
                  <h5 className="font-semibold text-gray-800 mb-1 line-clamp-1">
                    {post.title}
                  </h5>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                    {post.content}
                  </p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{new Date(post.createdAt!).toLocaleDateString()}</span>
                    <span className="flex items-center">
                      <MessageSquare className="w-3 h-3 mr-1" />
                      0 {t('boards.comments')}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>No posts yet. Be the first to share!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function BulletinBoards() {
  const { t } = useLanguage();

  return (
    <section>
      <h3 
        className="text-3xl font-bold text-gray-800 mb-8 text-center"
        data-testid="boards-title"
      >
        {t('boards.title')}
      </h3>
      
      <div className="grid lg:grid-cols-3 gap-8">
        {categories.map((category) => (
          <BoardCard key={category.key} category={category} />
        ))}
      </div>
    </section>
  );
}
