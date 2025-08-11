import { useState } from 'react';
import { useParams, Link } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import { isUnauthorizedError } from '@/lib/authUtils';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { ArrowLeft, MessageSquare } from 'lucide-react';
import type { Post, Comment, InsertComment } from '@shared/schema';

export default function PostDetail() {
  const { category, postId } = useParams<{ category: string; postId: string }>();
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [commentContent, setCommentContent] = useState('');

  const { data: post, isLoading: postLoading } = useQuery<Post>({
    queryKey: ['/api/posts', postId],
    queryFn: async () => {
      const response = await fetch(`/api/posts/${postId}`);
      if (!response.ok) throw new Error('Failed to fetch post');
      return response.json();
    },
  });

  const { data: comments, isLoading: commentsLoading } = useQuery<Comment[]>({
    queryKey: ['/api/posts', postId, 'comments'],
    queryFn: async () => {
      const response = await fetch(`/api/posts/${postId}/comments`);
      if (!response.ok) throw new Error('Failed to fetch comments');
      return response.json();
    },
  });

  const createCommentMutation = useMutation({
    mutationFn: async (data: InsertComment) => {
      return await apiRequest('POST', `/api/posts/${postId}/comments`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts', postId, 'comments'] });
      setCommentContent('');
      toast({
        title: 'Success',
        description: 'Comment added successfully!',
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

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim()) {
      toast({
        title: t('error'),
        description: 'Please enter a comment',
        variant: 'destructive',
      });
      return;
    }

    createCommentMutation.mutate({
      content: commentContent.trim(),
      postId: postId!,
      authorId: user?.id || '', // This will be overridden by the server with the actual user ID
    });
  };

  if (postLoading) {
    return (
      <div className="min-h-screen bg-white">
        <Navigation />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Skeleton className="h-8 w-32 mb-6" />
          <Card>
            <CardContent className="p-8">
              <Skeleton className="h-8 w-3/4 mb-4" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-2/3" />
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-white">
        <Navigation />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Card>
            <CardContent className="p-8 text-center">
              <p>Post not found</p>
              <Link href={`/boards/${category}`}>
                <Button className="mt-4">Back to Board</Button>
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
        <Link href={`/boards/${category}`}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Board
          </Button>
        </Link>

        {/* Post Content */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-4">
              {post.title}
            </h1>
            <div className="text-sm text-gray-500 mb-6">
              Posted on {new Date(post.createdAt!).toLocaleDateString()}
            </div>
            <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
              {post.content}
            </div>
          </CardContent>
        </Card>

        {/* Comments Section */}
        <Card>
          <CardContent className="p-8">
            <div className="flex items-center mb-6">
              <MessageSquare className="w-5 h-5 mr-2 text-gray-600" />
              <h2 className="text-xl font-semibold text-gray-800">
                Comments ({comments?.length || 0})
              </h2>
            </div>

            {/* Add Comment Form */}
            {isAuthenticated && (
              <form onSubmit={handleCommentSubmit} className="mb-8">
                <Textarea
                  placeholder={t('comment.placeholder')}
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  rows={4}
                  className="mb-4"
                  data-testid="textarea-comment"
                />
                <Button
                  type="submit"
                  disabled={createCommentMutation.isPending}
                  data-testid="button-submit-comment"
                >
                  {createCommentMutation.isPending ? t('loading') : t('comment.add')}
                </Button>
              </form>
            )}

            {/* Comments List */}
            <div className="space-y-4">
              {commentsLoading ? (
                [...Array(3)].map((_, i) => (
                  <div key={i} className="border-b border-gray-200 pb-4">
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-2/3 mb-2" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                ))
              ) : comments && comments.length > 0 ? (
                comments.map((comment) => (
                  <div 
                    key={comment.id} 
                    className="border-b border-gray-200 pb-4 last:border-b-0"
                    data-testid={`comment-${comment.id}`}
                  >
                    <div className="text-gray-700 mb-2 whitespace-pre-wrap">
                      {comment.content}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(comment.createdAt!).toLocaleDateString()}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>No comments yet. Be the first to comment!</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
