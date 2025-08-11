import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, hashPassword } from "./auth";
import { insertPostSchema, insertCommentSchema, insertSearchSchema, loginSchema, registerSchema } from "@shared/schema";
import { z } from "zod";
import passport from "passport";
import { apiClient } from "./apiClient";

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
      
      // 1. First check API client for built-in Korean recipes
      console.log(`🔍 Checking for built-in Korean recipes for "${menu}"`);
      const apiResults = await apiClient.searchKoreanContent(drama, menu);
      let recipes = apiResults.recipes;
      
      // 2. If no built-in recipes found, check for saved AI recipes
      if (!recipes || recipes.length === 0 || recipes[0].name.includes('클래식 버전')) {
        const savedRecipes = await storage.getAIRecipesByMenu(menu);
        
        if (savedRecipes.length > 0) {
          console.log(`✅ Found ${savedRecipes.length} saved AI recipes for "${menu}"`);
          recipes = savedRecipes.map(recipe => ({
            name: recipe.recipeName,
            type: recipe.type,
            description: recipe.description,
            difficulty: recipe.difficulty,
            time: recipe.time,
            ingredients: recipe.ingredients,
            authentic: recipe.authentic
          }));
        } else {
          // 3. Save AI-generated recipes for future use (only if they were newly generated)
          if (recipes && recipes.length > 0 && recipes[0].name.includes('클래식 버전')) {
            try {
              const recipesToSave = recipes.map(recipe => ({
                menuName: menu,
                recipeName: recipe.name,
                type: recipe.type,
                description: recipe.description,
                difficulty: recipe.difficulty,
                time: recipe.time,
                ingredients: recipe.ingredients,
                authentic: recipe.authentic || true
              }));
              
              await storage.saveAIRecipes(recipesToSave);
              console.log(`💾 Saved ${recipes.length} new AI recipes for "${menu}"`);
            } catch (saveError) {
              console.error(`⚠️ Failed to save AI recipes:`, saveError);
            }
          }
        }
      } else {
        console.log(`✅ Found built-in Korean recipes for "${menu}"`);
      }
      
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

  const httpServer = createServer(app);
  return httpServer;
}
