# Overview

This is a Korean cultural experience web application focused on K-dramas. The platform allows users to explore Korean culture through three main categories: recipes, expressions, and travel destinations, all connected to popular Korean dramas. The application features a search system where users can input drama titles and menu items to discover related cultural content, along with community bulletin boards for user-generated content and discussions.

# User Preferences

Preferred communication style: Simple, everyday language.

# Recent Changes (August 12, 2025)

## LangChain Integration for Enhanced Korean Recipe Generation
- **LangChain Framework Integration**: Added comprehensive LangChain support for Korean food recipe generation
  - Integrated @langchain/google-genai with Gemini 2.5 Pro model
  - Created structured prompt templates for authentic Korean recipe generation
  - Implemented image analysis capabilities for Korean food identification
- **Enhanced Recipe Format**: Expanded recipe structure with cultural depth
  - Added cultural_significance field explaining Korean cultural meaning
  - Included cooking_tips array with traditional cooking wisdom
  - Added serving_suggestions for proper Korean meal composition
  - Enhanced instructions with natural, grandmother-style cooking guidance
- **Improved Korean Expressions**: Enhanced expression generation with cultural context
  - Added cultural_meaning field for deeper Korean cultural understanding
  - Included food_connection linking expressions to specific dishes
  - Generated expressions with authentic Korean emotional nuances
  - Connected expressions to specific drama scenes and characters
- **Natural Language Enhancement**: Made all content more conversational and authentic
  - Recipe instructions written in warm, family-style Korean cooking language
  - Expressions include real Korean cultural emotions and contexts
  - Drama connections tell specific stories rather than generic references
- **New API Endpoints**: Added LangChain-powered endpoints
  - /api/langchain/recipe - Drama and menu based recipe generation
  - /api/langchain/analyze-image - Korean food image identification
  - /api/langchain/complete - Full content generation with image support
  - /api/langchain/travel - Korean travel destinations generation
- **Korean Travel Destinations**: Implemented comprehensive travel destination system
  - Created detailed fallback travel destinations with authentic Korean content
  - Included specific filming locations (강원도 양구군 for 사랑의 불시착)
  - Added traditional food districts (명동 김치찌개 골목)
  - Provided practical travel information: transportation, admission, best seasons
  - Connected destinations to drama scenes and cultural significance
  - Included local specialties and insider travel tips
- **Travel Page Enhancement**: Improved travel destination display
  - Added LangChain integration for real-time travel destination loading
  - Enhanced UI with detailed travel information cards
  - Included drama connections, food connections, and cultural significance
  - Added practical information like transportation, admission, and tips
- **Frontend Component**: Enhanced LangChainDemo component (/langchain route)
  - Interactive interface for testing LangChain Korean recipe generation
  - Support for both text input and image upload
  - Display of enhanced recipe format with cultural information
  - Added comprehensive travel destinations section with detailed travel information

# Previous Changes (August 12, 2025)

## Recipe Accuracy Enhancement - Authentic Korean Ingredients
- **떡볶이 Recipe Updated**: Changed from generic to authentic Korean recipe using provided ingredient list
  - Corrected description: maintained "고추장 베이스" (gochujang-based) for authenticity
  - Updated ingredients to match authentic Korean recipe: 떡볶이 주재료 500g, 고추장 3큰술, 간장 2큰술, 마늘 3쪽, 참기름 1큰술, 파 2대, 깨 1큰술, 설탕 1큰술, 후추 약간
  - Added gochujang as primary seasoning, kept soy sauce as secondary flavor enhancer
- **Single Recipe Display**: Confirmed each menu shows only one representative recipe
  - Predefined recipes return first item only
  - AI-generated recipes save and return first item only
  - Client displays properly with no duplicates

## Complete Recipe System Overhaul & Individual Menu Keywords - FINAL FIX
- **Database Recipe Corrections**: Fixed all 김밥 recipes to authentic Korean standards
  - 기본김밥: 김, 계란말이, 당근채, 단무지 (correct base ingredients)
  - 참치김밥: base + 참치, 마요네즈 (proper additions only)
  - 야채김밥: base + 시금치, 우엉 (traditional vegetables)
- **Added 냉면 to Predefined Recipes**: Added 물냉면, 비빔냉면, 함흥냉면 to fast-path database
  - 물냉면: 냉면 사리, 냉면 육수, 오이, 배, 삶은 달걀, 소고기 편육, 식초, 겨자
  - 비빔냉면: 냉면 사리, 고추장, 식초, 설탕, 오이, 배, 삶은 달걀, 참기름
  - 함흥냉면: 함흥냉면 사리, 회, 오이, 배, 무, 고추장, 식초, 마늘
- **Fixed Fallback Template**: Changed generic ingredients to menu-specific placeholders
  - Before: "주재료", "양념", "부재료" (identical for all menus)
  - After: "${menu} 주재료", "${menu} 전용 양념", "${menu} 특화 부재료"
- **Cache & Data Cleanup**: Completely purged outdated AI recipes and cache entries
  - Deleted all incorrect AI-generated recipes from database
  - Cleared all cached search results containing wrong information
  - System now returns fresh, accurate results for all searches
- **Gemini API Optimization**: Enhanced prompts for authentic Korean home cooking
  - Removed all drama-related creative elements from recipe generation
  - Added "한국인이 실제로 만드는 기본 레시피" prompt for authenticity
  - Requests 1-person servings with step-by-step instructions and exact measurements
- **Menu-Specific Recipe Generation**: COMPLETELY FIXED AI generating identical generic ingredients
  - Previous issue: All menus returned same basic seasonings (간장, 마늘, 참기름, 파, 깨)
  - Final solution: Enhanced prompts + fixed fallback templates + expanded predefined recipes
  - Results verified: Each menu generates unique, authentic recipes (냉면→메밀면+냉면육수+연겨자, 새로운음식→완전창작레시피)
- **Individual Menu Keywords Added**: Fixed specific menu searches not triggering fast-path
  - Added individual keys: '함흥냉면', '물냉면', '비빔냉면', '기본김밥', '참치김밥', '야채김밥'
  - Before: "함흥냉면" search → AI generation (25-40s)
  - After: "함흥냉면" search → Fast-path database (0.1s)
- **Route Logic Simplified**: Removed complex override logic that was ignoring API client results
  - API client handles predefined vs AI logic internally
  - Routes now trust API client responses directly
- **Menu System Simplified**: Each category now returns single representative recipe
  - 김밥 → 기본김밥 only (김, 계란말이, 당근채, 단무지)
  - 냉면 → 함흥냉면 only (함흥냉면 사리, 회, 오이, 배, 무, 고추장, 식초, 마늘)
  - Eliminates user confusion from multiple similar recipes
- **Performance & Accuracy Verified**: Fast-path recipes <1s, new AI recipes ~25-40s with correct menu-specific results

# Previous Changes (August 11, 2025)

## Authentication System Overhaul
- Replaced Replit Auth with local email/password authentication
- Added bcryptjs for secure password hashing
- Created AuthPage with login/registration forms
- Added social login UI placeholders (Google, Facebook, Twitter, Instagram)
- Updated user schema to support multiple authentication providers
- Modified all user-related API endpoints to work with new auth system

## Advanced Search System Implementation
- Implemented external API integration with streaming support and optimized caching
- Added LRU (Least Recently Used) cache algorithm with TTL (Time To Live) expiration
- Created multi-tier caching strategy for different content types:
  - Search results: 30 minutes TTL
  - Recipe data: 1 hour TTL  
  - Drama information: 2 hours TTL
  - Travel/location data: 3 hours TTL
- Implemented Server-Sent Events (SSE) for real-time streaming search results
- Added cache management endpoints for monitoring and maintenance
- Optimized API calls to request only necessary data fields
- Enhanced search results with contextual content:
  - Recipes → Lunch box variations with authentic Korean ingredients
  - Expressions → Drama-specific Korean phrases with difficulty levels
  - Travel → Filming location details with verification status

## AI Recipe Storage & Reuse System
- Created AI-generated recipe database table (ai_recipes) for persistent storage
- Implemented hybrid recipe system: database lookup first, then AI generation for new menus
- Added automatic saving of AI-generated Korean recipes to database for future reuse
- Enhanced search performance: saved recipes load instantly, new menus generate once and store
- All AI-generated Korean recipes are now preserved and reused across different drama searches
- System prioritizes speed with database recipes while maintaining comprehensive coverage through AI

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with conditional rendering based on authentication state
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent design
- **Styling**: Tailwind CSS with custom Korean-themed color palette and CSS variables
- **State Management**: TanStack Query for server state and React Context for language preferences
- **Internationalization**: Custom translation system supporting Korean and English languages

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **API Design**: RESTful endpoints with structured error handling and request logging middleware
- **File Structure**: Monorepo structure with shared schema definitions between client and server

## Authentication System
- **Provider**: Local authentication with email/password + Social OAuth (planned)
- **Session Management**: Express sessions with PostgreSQL session store using connect-pg-simple
- **Strategy**: Passport.js with Local strategy for email/password authentication
- **Password Security**: bcryptjs for password hashing with salt rounds
- **User Registration**: Email validation, password requirements (minimum 6 characters)
- **Social Login**: Planned support for Google, Facebook, Twitter, Instagram (UI ready, OAuth pending API keys)

## Data Storage
- **Primary Database**: PostgreSQL with Neon serverless driver for scalable cloud deployment
- **Schema Design**: 
  - Users table with email/password fields, provider tracking, and profile data
  - Posts and comments tables for bulletin board functionality
  - Search history table for tracking user searches
  - Sessions table for authentication state persistence
- **Migrations**: Drizzle Kit for database schema management and migrations

## Content Management
- **Categories**: Three main content areas - recipes, expressions, and travel destinations
- **User-Generated Content**: Community bulletin boards with categorized posts and threaded comments
- **Search Functionality**: Advanced search system with external API integration, real-time streaming, and intelligent caching
- **Cache Management**: Multi-tier LRU caching with configurable TTL for optimal performance
- **API Optimization**: Selective data retrieval and streaming responses for reduced bandwidth usage

## Development Features
- **Hot Reload**: Vite development server with HMR for rapid development
- **Type Safety**: Full TypeScript coverage across client, server, and shared code
- **Error Handling**: Runtime error overlay for development and structured error responses
- **Code Organization**: Path aliases for clean imports and modular component structure

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Database Driver**: @neondatabase/serverless for WebSocket-based connections

## Authentication Services
- **Replit Authentication**: Integrated OIDC provider for user authentication
- **OpenID Client**: Standard OpenID Connect implementation for secure auth flows

## UI and Design
- **Radix UI**: Headless component primitives for accessibility and behavior
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Icon library for consistent iconography
- **Google Fonts**: Inter font family for typography

## Development Tools
- **Vite**: Fast build tool with plugin ecosystem for development experience
- **TanStack Query**: Server state management with caching and synchronization
- **Wouter**: Lightweight routing library for client-side navigation
- **ESBuild**: JavaScript bundler for production builds

## Form and Validation
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime type validation and schema definition
- **Hookform Resolvers**: Integration between React Hook Form and Zod validation

## Deployment Platform
- **Replit**: Cloud development and hosting platform with integrated services
- **Replit Plugins**: Development-specific tools including cartographer and error modals