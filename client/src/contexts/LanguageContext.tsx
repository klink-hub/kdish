import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type Language = 'ko' | 'en';

interface Translations {
  [key: string]: {
    ko: string;
    en: string;
  };
}

const translations: Translations = {
  'app.title': {
    ko: '한국드라마와 함께하는 한국문화체험',
    en: 'Korean Cultural Experience with K-Dramas'
  },
  'nav.login': {
    ko: '로그인',
    en: 'Login'
  },
  'nav.logout': {
    ko: '로그아웃',
    en: 'Logout'
  },
  'hero.title': {
    ko: '한국드라마와 함께하는 한국문화체험',
    en: 'Korean Cultural Experience with K-Dramas'
  },
  'hero.subtitle': {
    ko: '좋아하는 드라마 속 음식과 함께 한국어와 여행지를 알아보세요',
    en: 'Discover Korean language and travel destinations through your favorite drama foods'
  },
  'form.title': {
    ko: '드라마와 메뉴를 입력해주세요',
    en: 'Enter Drama Title and Menu'
  },
  'form.dramaLabel': {
    ko: '드라마 제목',
    en: 'Drama Title'
  },
  'form.dramaPlaceholder': {
    ko: '예: 사랑의 불시착',
    en: 'e.g., Crash Landing on You'
  },
  'form.menuLabel': {
    ko: '메뉴 이름',
    en: 'Menu Name'
  },
  'form.menuPlaceholder': {
    ko: '예: 김치찌개',
    en: 'e.g., Kimchi Jjigae'
  },
  'form.searchButton': {
    ko: '검색하기',
    en: 'Search'
  },
  'cards.recipe.title': {
    ko: '레시피',
    en: 'Recipes'
  },
  'cards.recipe.description': {
    ko: '드라마 속 음식의 정통 한국 레시피를 알아보세요',
    en: 'Learn authentic Korean recipes from your favorite dramas'
  },
  'cards.recipe.button': {
    ko: '레시피 보기',
    en: 'View Recipes'
  },
  'cards.expressions.title': {
    ko: '한글 표현',
    en: 'Korean Expressions'
  },
  'cards.expressions.description': {
    ko: '음식과 관련된 유용한 한국어 표현을 배워보세요',
    en: 'Learn useful Korean expressions related to food'
  },
  'cards.expressions.button': {
    ko: '표현 보기',
    en: 'View Expressions'
  },
  'cards.travel.title': {
    ko: '여행지',
    en: 'Travel Destinations'
  },
  'cards.travel.description': {
    ko: '드라마 촬영지와 관련 문화 체험지를 추천받아보세요',
    en: 'Get recommendations for drama filming locations and cultural sites'
  },
  'cards.travel.button': {
    ko: '여행지 보기',
    en: 'View Destinations'
  },
  'boards.title': {
    ko: '커뮤니티 게시판',
    en: 'Community Boards'
  },
  'boards.recipe.title': {
    ko: '레시피 게시판',
    en: 'Recipe Board'
  },
  'boards.expressions.title': {
    ko: '한글 표현 게시판',
    en: 'Korean Expressions Board'
  },
  'boards.travel.title': {
    ko: '여행지 게시판',
    en: 'Travel Board'
  },
  'boards.writePost': {
    ko: '글쓰기',
    en: 'Write Post'
  },
  'boards.comments': {
    ko: '댓글',
    en: 'comments'
  },
  'footer.about': {
    ko: '서비스 소개',
    en: 'About'
  },
  'footer.description': {
    ko: '한국 드라마를 통해 한국 문화를 체험하고 한국어를 배워보세요.',
    en: 'Experience Korean culture and learn Korean through K-dramas.'
  },
  'footer.contact': {
    ko: '연락처',
    en: 'Contact'
  },
  'footer.social': {
    ko: '소셜 미디어',
    en: 'Social Media'
  },
  'loading': {
    ko: '로딩 중...',
    en: 'Loading...'
  },
  'error': {
    ko: '오류가 발생했습니다',
    en: 'An error occurred'
  },
  'unauthorized': {
    ko: '로그인이 필요합니다',
    en: 'Login required'
  },
  'post.edit': {
    ko: '수정',
    en: 'Edit'
  },
  'post.delete': {
    ko: '삭제',
    en: 'Delete'
  },
  'post.save': {
    ko: '저장',
    en: 'Save'
  },
  'post.cancel': {
    ko: '취소',
    en: 'Cancel'
  },
  'comment.add': {
    ko: '댓글 작성',
    en: 'Add Comment'
  },
  'comment.placeholder': {
    ko: '댓글을 입력하세요...',
    en: 'Enter your comment...'
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('ko');

  useEffect(() => {
    const saved = localStorage.getItem('language') as Language;
    if (saved && (saved === 'ko' || saved === 'en')) {
      setLanguage(saved);
    }
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string): string => {
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
