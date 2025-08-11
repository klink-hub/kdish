import { useState } from 'react';
import { useParams, useLocation, Link } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import { isUnauthorizedError } from '@/lib/authUtils';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Utensils, MessageCircle, MapPin, Plus, ArrowLeft } from 'lucide-react';
import type { Post, InsertPost } from '@shared/schema';

const categoryIcons = {
  recipe: Utensils,
  expression: MessageCircle,
  travel: MapPin,
};

export default function BoardPage() {
  const { category } = useParams<{ category: string }>();
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isWriting, setIsWriting] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const Icon = categoryIcons[category as keyof typeof categoryIcons] || Utensils;

  const { data: posts, isLoading } = useQuery<Post[]>({
    queryKey: ['/api/posts', category],
    queryFn: async () => {
      const response = await fetch(`/api/posts?category=${category}`);
      if (!response.ok) throw new Error('Failed to fetch posts');
      return response.json();
    },
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: InsertPost) => {
      return await apiRequest('POST', '/api/posts', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts', category] });
      setIsWriting(false);
      setTitle('');
      setContent('');
      toast({
        title: 'Success',
        description: 'Post created successfully!',
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: t('unauthorized'),
          description: 'Logging in again...',
          variant: 'destructive',
        });
        setTimeout(() => {
          window.location.href = '/api/login';
        }, 500);
        return;
      }
      toast({
        title: t('error'),
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast({
        title: t('error'),
        description: 'Please fill in all fields',
        variant: 'destructive',
      });
      return;
    }

    createPostMutation.mutate({
      title: title.trim(),
      content: content.trim(),
      category: category!,
      authorId: user?.id || '', // This will be overridden by the server with the actual user ID
    });
  };

  if (!category || !categoryIcons[category as keyof typeof categoryIcons]) {
    return (
      <div className="min-h-screen bg-white">
        <Navigation />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Card>
            <CardContent className="p-8 text-center">
              <p>Board not found</p>
              <Link href="/">
                <Button className="mt-4">Go Home</Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center">
              <Icon className="text-red-600 w-8 h-8 mr-3" />
              {t(`boards.${category}.title`)}
            </h1>
            
            {isAuthenticated && (
              <Button
                onClick={() => setIsWriting(!isWriting)}
                className="bg-red-600 hover:bg-red-700"
                data-testid="button-write-post"
              >
                <Plus className="w-4 h-4 mr-2" />
                {t('boards.writePost')}
              </Button>
            )}
          </div>
        </div>

        {isWriting && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Write New Post</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  placeholder="Post title..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  data-testid="input-post-title"
                />
                <Textarea
                  placeholder="Write your post content..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={6}
                  data-testid="textarea-post-content"
                />
                <div className="flex space-x-2">
                  <Button
                    type="submit"
                    disabled={createPostMutation.isPending}
                    data-testid="button-submit-post"
                  >
                    {createPostMutation.isPending ? t('loading') : t('post.save')}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsWriting(false)}
                    data-testid="button-cancel-post"
                  >
                    {t('post.cancel')}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="space-y-4">
          {isLoading ? (
            [...Array(5)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-3/4 mb-3" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-2/3 mb-4" />
                  <Skeleton className="h-3 w-32" />
                </CardContent>
              </Card>
            ))
          ) : posts && posts.length > 0 ? (
            posts.map((post) => (
              <Link key={post.id} href={`/boards/${category}/${post.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">
                      {post.title}
                    </h3>
                    <p className="text-gray-600 mb-4 line-clamp-3">
                      {post.content}
                    </p>
                    <div className="flex justify-between items-center text-sm text-gray-500">
                      <span>{new Date(post.createdAt!).toLocaleDateString()}</span>
                      <span>0 {t('boards.comments')}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : (
            <Card>
              <CardContent className="p-8 text-center text-gray-500">
                <p>No posts yet. Be the first to share!</p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
