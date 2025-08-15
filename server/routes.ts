import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, hashPassword } from "./auth";
import { insertPostSchema, insertCommentSchema, insertSearchSchema, loginSchema, registerSchema } from "@shared/schema";
import { z } from "zod";
import passport from "passport";
import { apiClient } from "./apiClient";
import { identifyKoreanFood } from "./gemini";
import multer from "multer";

// Configure multer for image uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(null, false);
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      res.json(req.user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Register endpoint
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { email, password, firstName, lastName } = registerSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists with this email" });
      }
      
      // Hash password and create user
      const hashedPassword = await hashPassword(password);
      const user = await storage.createUser({
        email,
        password: hashedPassword,
        firstName,
        lastName,
        provider: 'local'
      });
      
      // Log them in automatically
      req.login(user, (err) => {
        if (err) {
          console.error("Error logging in user after registration:", err);
          return res.status(500).json({ message: "Registration successful, but login failed" });
        }
        res.status(201).json({ message: "Registration successful", user: { ...user, password: undefined } });
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid registration data", errors: error.errors });
      }
      console.error("Registration error:", error);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  // Login endpoint
  app.post('/api/auth/login', (req, res, next) => {
    try {
      loginSchema.parse(req.body);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid login data", errors: error.errors });
      }
    }
    
    passport.authenticate('local', (err: any, user: any, info: any) => {
      if (err) {
        console.error("Login error:", err);
        return res.status(500).json({ message: "Login failed" });
      }
      if (!user) {
        return res.status(401).json({ message: info?.message || "Invalid credentials" });
      }
      
      req.login(user, (err) => {
        if (err) {
          console.error("Error establishing session:", err);
          return res.status(500).json({ message: "Login failed" });
        }
        res.json({ message: "Login successful", user: { ...user, password: undefined } });
      });
    })(req, res, next);
  });

  // Logout endpoint
  app.post('/api/auth/logout', (req, res) => {
    req.logout((err) => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logout successful" });
    });
  });

  // Posts routes
  app.get('/api/posts', async (req, res) => {
    try {
      const category = req.query.category as string;
      const posts = await storage.getPosts(category);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching posts:", error);
      res.status(500).json({ message: "Failed to fetch posts" });
    }
  });

  app.get('/api/posts/:id', async (req, res) => {
    try {
      const post = await storage.getPost(req.params.id);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      res.json(post);
    } catch (error) {
      console.error("Error fetching post:", error);
      res.status(500).json({ message: "Failed to fetch post" });
    }
  });

  app.post('/api/posts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const postData = insertPostSchema.parse({ ...req.body, authorId: userId });
      const post = await storage.createPost(postData);
      res.status(201).json(post);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid post data", errors: error.errors });
      }
      console.error("Error creating post:", error);
      res.status(500).json({ message: "Failed to create post" });
    }
  });

  app.put('/api/posts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const post = await storage.getPost(req.params.id);
      
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      if (post.authorId !== userId) {
        return res.status(403).json({ message: "Not authorized to edit this post" });
      }

      const updateData = insertPostSchema.partial().parse(req.body);
      const updatedPost = await storage.updatePost(req.params.id, updateData);
      res.json(updatedPost);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid post data", errors: error.errors });
      }
      console.error("Error updating post:", error);
      res.status(500).json({ message: "Failed to update post" });
    }
  });

  app.delete('/api/posts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const post = await storage.getPost(req.params.id);
      
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      if (post.authorId !== userId) {
        return res.status(403).json({ message: "Not authorized to delete this post" });
      }

      await storage.deletePost(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting post:", error);
      res.status(500).json({ message: "Failed to delete post" });
    }
  });

  // Comments routes
  app.get('/api/posts/:postId/comments', async (req, res) => {
    try {
      const comments = await storage.getCommentsByPostId(req.params.postId);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post('/api/posts/:postId/comments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const commentData = insertCommentSchema.parse({
        ...req.body,
        postId: req.params.postId,
        authorId: userId
      });
      const comment = await storage.createComment(commentData);
      res.status(201).json(comment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid comment data", errors: error.errors });
      }
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  app.delete('/api/comments/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      // Note: You might want to add proper authorization check for comment deletion
      await storage.deleteComment(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(500).json({ message: "Failed to delete comment" });
    }
  });

  // Enhanced search routes with external API and caching
  app.post('/api/search', async (req, res) => {
    try {
      const searchData = insertSearchSchema.parse(req.body);
      
      const { drama, menu } = searchData;
      
      // Save search to database for history tracking
      const search = await storage.saveSearch(searchData);
      
      // Use API client for all recipe searches (handles both predefined and AI generation)
      console.log(`🔍 Checking for built-in Korean recipes for "${menu}"`);
      const apiResults = await apiClient.searchKoreanContent(drama, menu);
      
      // Trust the API client result - it handles predefined vs AI logic internally
      const recipes = apiResults.recipes;
      
      // Get other content (expressions, travels) using API client
      const [expressions, travels] = await Promise.all([
        apiClient.searchKoreanContent(drama, menu).then(r => r.expressions),
        apiClient.searchKoreanContent(drama, menu).then(r => r.travels)
      ]);
      
      const searchResults = { recipes, expressions, travels };
      
      // Return both the saved search record and the results
      res.status(201).json({
        ...search,
        results: searchResults
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid search data", errors: error.errors });
      }
      console.error("Error in search:", error);
      res.status(500).json({ message: "Failed to perform search" });
    }
  });

  app.get('/api/search/history', async (req, res) => {
    try {
      const userId = req.query.userId as string;
      const history = await storage.getSearchHistory(userId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching search history:", error);
      res.status(500).json({ message: "Failed to fetch search history" });
    }
  });

  // Cache management endpoints
  // Image analysis endpoint for menu identification
  app.post('/api/analyze-image', upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }

      console.log(`📸 Analyzing uploaded image: ${req.file.originalname} (${req.file.size} bytes)`);
      
      // Use Gemini to identify the Korean food in the image
      const identifiedMenu = await identifyKoreanFood(req.file.buffer, req.file.mimetype);
      
      if (!identifiedMenu) {
        return res.status(400).json({ message: "Could not identify Korean food in the image" });
      }

      console.log(`✅ Image analysis complete: Identified as "${identifiedMenu}"`);
      
      res.json({
        success: true,
        identifiedMenu: identifiedMenu,
        originalFilename: req.file.originalname
      });
    } catch (error) {
      console.error("❌ Error analyzing image:", error);
      res.status(500).json({ message: "Failed to analyze image" });
    }
  });

  app.get('/api/cache/stats', async (req, res) => {
    try {
      const stats = apiClient.getCacheStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching cache stats:", error);
      res.status(500).json({ message: "Failed to fetch cache statistics" });
    }
  });

  app.post('/api/cache/clear', async (req, res) => {
    try {
      const { type } = req.body;
      apiClient.clearCache(type);
      res.json({ message: `Cache ${type ? type + ' ' : ''}cleared successfully` });
    } catch (error) {
      console.error("Error clearing cache:", error);
      res.status(500).json({ message: "Failed to clear cache" });
    }
  });

  // Streaming search endpoint for real-time results
  app.get('/api/search/stream/:drama/:menu', async (req, res) => {
    try {
      const { drama, menu } = req.params;
      
      // Set headers for Server-Sent Events
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('Access-Control-Allow-Origin', '*');
      
      // Send initial connection message
      res.write(`data: ${JSON.stringify({ type: 'connected', message: 'Search stream started' })}\n\n`);
      
      try {
        // Stream search results as they become available
        const searchResults = await apiClient.searchKoreanContent(
          decodeURIComponent(drama), 
          decodeURIComponent(menu)
        );
        
        // Send recipes first
        res.write(`data: ${JSON.stringify({ 
          type: 'recipes', 
          data: searchResults.recipes 
        })}\n\n`);
        
        // Small delay to simulate streaming
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Send expressions
        res.write(`data: ${JSON.stringify({ 
          type: 'expressions', 
          data: searchResults.expressions 
        })}\n\n`);
        
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Send travel data
        res.write(`data: ${JSON.stringify({ 
          type: 'travels', 
          data: searchResults.travels 
        })}\n\n`);
        
        // Send completion message
        res.write(`data: ${JSON.stringify({ 
          type: 'complete', 
          message: 'Search completed' 
        })}\n\n`);
        
      } catch (searchError: any) {
        res.write(`data: ${JSON.stringify({ 
          type: 'error', 
          message: 'Search failed: ' + (searchError?.message || 'Unknown error')
        })}\n\n`);
      }
      
      res.end();
    } catch (error) {
      console.error("Error in streaming search:", error);
      res.status(500).json({ message: "Failed to start search stream" });
    }
  });

  // Korean learning expressions endpoint
  app.post('/api/korean-expressions', async (req, res) => {
    try {
      const { topic, level } = req.body;
      
      if (!topic) {
        return res.status(400).json({ error: 'Topic is required' });
      }

      const validLevels = ['beginner', 'intermediate', 'advanced'];
      const selectedLevel = validLevels.includes(level) ? level : 'intermediate';

      console.log(`🔤 Generating Korean expressions for topic: "${topic}", level: "${selectedLevel}"`);
      
      const { generateKoreanLearningExpressions } = await import('./gemini');
      const expressions = await generateKoreanLearningExpressions(topic, selectedLevel);
      
      res.json({
        success: true,
        topic,
        level: selectedLevel,
        expressions
      });
    } catch (error) {
      console.error('Error generating Korean expressions:', error);
      res.status(500).json({ 
        success: false,
        error: 'Failed to generate Korean expressions',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // LangChain-powered Korean recipe generation endpoint
  app.post('/api/langchain/recipe', async (req, res) => {
    try {
      const { drama, menu } = req.body;
      
      if (!drama || !menu) {
        return res.status(400).json({ error: 'Drama and menu are required' });
      }

      console.log(`🔗 LangChain recipe request: "${drama}" - "${menu}"`);
      
      const { langChainService } = await import('./langchain');
      const recipe = await langChainService.generateKoreanRecipe(drama, menu);
      
      res.json({
        success: true,
        drama,
        menu,
        recipe,
        source: 'langchain'
      });
    } catch (error) {
      console.error('LangChain recipe generation error:', error);
      res.status(500).json({ 
        success: false,
        error: 'Failed to generate Korean recipe with LangChain',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // LangChain-powered image analysis for Korean food
  app.post('/api/langchain/analyze-image', upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }

      console.log(`🔗 LangChain image analysis: ${req.file.originalname} (${req.file.size} bytes)`);
      
      const { langChainService } = await import('./langchain');
      const identifiedMenu = await langChainService.analyzeKoreanFoodImage(req.file.buffer, req.file.mimetype);
      
      console.log(`✅ LangChain identified Korean food: "${identifiedMenu}"`);
      
      res.json({
        success: true,
        identifiedMenu: identifiedMenu,
        originalFilename: req.file.originalname,
        source: 'langchain'
      });
    } catch (error) {
      console.error("❌ LangChain image analysis error:", error);
      res.status(500).json({ message: "Failed to analyze image with LangChain" });
    }
  });

  // LangChain-powered travel destinations generation
  app.post('/api/langchain/travel', async (req, res) => {
    try {
      const { drama, menu } = req.body;
      
      if (!drama || !menu) {
        return res.status(400).json({ error: 'Drama and menu are required' });
      }

      console.log(`🔗 LangChain travel request: "${drama}" - "${menu}"`);
      
      const { langChainService } = await import('./langchain');
      const destinations = await langChainService.generateKoreanTravelDestinations(drama, menu);
      
      res.json({
        success: true,
        drama,
        menu,
        destinations,
        source: 'langchain'
      });
    } catch (error) {
      console.error('LangChain travel generation error:', error);
      res.status(500).json({ 
        success: false,
        error: 'Failed to generate Korean travel destinations with LangChain',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // LangChain-powered complete Korean content generation
  app.post('/api/langchain/complete', upload.single('image'), async (req, res) => {
    try {
      const { drama, menu } = req.body;
      
      if (!drama) {
        return res.status(400).json({ error: 'Drama is required' });
      }

      console.log(`🔗 LangChain complete content generation: "${drama}" - "${menu || 'from image'}"`);
      
      const { langChainService } = await import('./langchain');
      
      const result = await langChainService.generateCompleteKoreanContent(
        drama, 
        menu || '', 
        req.file?.buffer, 
        req.file?.mimetype
      );
      
      res.json({
        success: true,
        ...result
      });
    } catch (error) {
      console.error('LangChain complete generation error:', error);
      res.status(500).json({ 
        success: false,
        error: 'Failed to generate complete Korean content',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
