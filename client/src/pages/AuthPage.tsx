import { useState } from 'react';
import { useLocation } from 'wouter';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLanguage } from '@/contexts/LanguageContext';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { User, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { FaGoogle, FaFacebook, FaInstagram } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import type { LoginData, RegisterData } from '@shared/schema';

export default function AuthPage() {
  const [, navigate] = useLocation();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: ''
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginData) => {
      return await apiRequest('POST', '/api/auth/login', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      toast({
        title: '로그인 성공',
        description: '환영합니다!',
      });
      navigate('/');
    },
    onError: (error) => {
      toast({
        title: '로그인 실패',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterData) => {
      return await apiRequest('POST', '/api/auth/register', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      toast({
        title: '회원가입 성공',
        description: '환영합니다!',
      });
      navigate('/');
    },
    onError: (error) => {
      toast({
        title: '회원가입 실패',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isLogin) {
      if (!formData.email || !formData.password) {
        toast({
          title: '오류',
          description: '이메일과 비밀번호를 입력해주세요.',
          variant: 'destructive',
        });
        return;
      }
      loginMutation.mutate({
        email: formData.email,
        password: formData.password
      });
    } else {
      if (!formData.email || !formData.password || !formData.firstName || !formData.lastName) {
        toast({
          title: '오류',
          description: '모든 필드를 입력해주세요.',
          variant: 'destructive',
        });
        return;
      }
      registerMutation.mutate({
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName
      });
    }
  };

  const handleSocialLogin = (provider: string) => {
    toast({
      title: '준비 중',
      description: `${provider} 로그인은 준비 중입니다.`,
      variant: 'default',
    });
  };

  const isLoading = loginMutation.isPending || registerMutation.isPending;

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
      <Navigation />
      
      <main className="max-w-md mx-auto px-4 py-12">
        <Card className="shadow-xl border-0">
          <CardHeader className="text-center pb-6">
            <div className="mx-auto w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mb-4">
              <User className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-800">
              {isLogin ? '로그인' : '회원가입'}
            </CardTitle>
            <p className="text-gray-600 mt-2">
              {isLogin 
                ? '한국 문화 체험 플랫폼에 오신 것을 환영합니다' 
                : '새 계정을 만들어 한국 문화를 탐험해보세요'
              }
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName" className="text-sm font-medium text-gray-700">
                      이름
                    </Label>
                    <Input
                      id="firstName"
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                      placeholder="이름"
                      className="mt-1"
                      data-testid="input-firstname"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName" className="text-sm font-medium text-gray-700">
                      성
                    </Label>
                    <Input
                      id="lastName"
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                      placeholder="성"
                      className="mt-1"
                      data-testid="input-lastname"
                    />
                  </div>
                </div>
              )}
              
              <div>
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                  이메일
                </Label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="이메일을 입력하세요"
                    className="pl-10"
                    data-testid="input-email"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                  비밀번호
                </Label>
                <div className="relative mt-1">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    placeholder="비밀번호를 입력하세요"
                    className="pl-10 pr-10"
                    data-testid="input-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    data-testid="button-toggle-password"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {!isLogin && (
                  <p className="text-xs text-gray-500 mt-1">
                    최소 6자 이상 입력해주세요
                  </p>
                )}
              </div>
              
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-3"
                data-testid="button-submit"
              >
                {isLoading ? '처리 중...' : (isLogin ? '로그인' : '회원가입')}
              </Button>
            </form>
            
            <div className="relative">
              <Separator />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="bg-white px-4 text-sm text-gray-500">또는</span>
              </div>
            </div>
            
            <div className="space-y-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleSocialLogin('Google')}
                className="w-full border-gray-300 hover:bg-gray-50"
                data-testid="button-google"
              >
                <FaGoogle className="w-4 h-4 mr-3 text-red-500" />
                Google로 {isLogin ? '로그인' : '가입'}
              </Button>
              
              <Button
                type="button"
                variant="outline"
                onClick={() => handleSocialLogin('Facebook')}
                className="w-full border-gray-300 hover:bg-gray-50"
                data-testid="button-facebook"
              >
                <FaFacebook className="w-4 h-4 mr-3 text-blue-600" />
                Facebook으로 {isLogin ? '로그인' : '가입'}
              </Button>
              
              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleSocialLogin('Twitter')}
                  className="border-gray-300 hover:bg-gray-50"
                  data-testid="button-twitter"
                >
                  <FaXTwitter className="w-4 h-4 mr-2 text-black" />
                  X (Twitter)
                </Button>
                
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleSocialLogin('Instagram')}
                  className="border-gray-300 hover:bg-gray-50"
                  data-testid="button-instagram"
                >
                  <FaInstagram className="w-4 h-4 mr-2 text-pink-600" />
                  Instagram
                </Button>
              </div>
            </div>
            
            <div className="text-center">
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm text-red-600 hover:text-red-700 hover:underline"
                data-testid="button-switch-mode"
              >
                {isLogin 
                  ? '계정이 없으신가요? 회원가입하기' 
                  : '이미 계정이 있으신가요? 로그인하기'
                }
              </button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}