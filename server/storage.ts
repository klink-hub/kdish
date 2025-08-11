import {
  users,
  posts,
  comments,
  searchHistory,
  aiRecipes,
  type User,
  type UpsertUser,
  type Post,
  type InsertPost,
  type Comment,
  type InsertComment,
  type SearchHistory,
  type InsertSearch,
  type AIRecipe,
  type InsertAIRecipe,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByProvider(provider: string, providerId: string): Promise<User | undefined>;
  createUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<UpsertUser>): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Post operations
  getPosts(category?: string): Promise<Post[]>;
  getPost(id: string): Promise<Post | undefined>;
  createPost(post: InsertPost): Promise<Post>;
  updatePost(id: string, post: Partial<InsertPost>): Promise<Post>;
  deletePost(id: string): Promise<void>;
  
  // Comment operations
  getCommentsByPostId(postId: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  deleteComment(id: string): Promise<void>;
  
  // Search operations
  saveSearch(search: InsertSearch): Promise<SearchHistory>;
  getSearchHistory(userId?: string): Promise<SearchHistory[]>;
  
  // AI Recipe operations
  getAIRecipesByMenu(menuName: string): Promise<AIRecipe[]>;
  saveAIRecipes(recipes: InsertAIRecipe[]): Promise<AIRecipe[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByProvider(provider: string, providerId: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(and(eq(users.provider, provider), eq(users.providerId, providerId)));
    return user;
  }

  async createUser(userData: UpsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<UpsertUser>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Post operations
  async getPosts(category?: string): Promise<Post[]> {
    const query = category 
      ? db.select().from(posts).where(eq(posts.category, category)).orderBy(desc(posts.createdAt))
      : db.select().from(posts).orderBy(desc(posts.createdAt));
    
    return await query;
  }

  async getPost(id: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post;
  }

  async createPost(post: InsertPost): Promise<Post> {
    const [newPost] = await db.insert(posts).values(post).returning();
    return newPost;
  }

  async updatePost(id: string, postData: Partial<InsertPost>): Promise<Post> {
    const [updatedPost] = await db
      .update(posts)
      .set({ ...postData, updatedAt: new Date() })
      .where(eq(posts.id, id))
      .returning();
    return updatedPost;
  }

  async deletePost(id: string): Promise<void> {
    await db.delete(posts).where(eq(posts.id, id));
  }

  // Comment operations
  async getCommentsByPostId(postId: string): Promise<Comment[]> {
    return await db
      .select()
      .from(comments)
      .where(eq(comments.postId, postId))
      .orderBy(desc(comments.createdAt));
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const [newComment] = await db.insert(comments).values(comment).returning();
    return newComment;
  }

  async deleteComment(id: string): Promise<void> {
    await db.delete(comments).where(eq(comments.id, id));
  }

  // Search operations
  async saveSearch(search: InsertSearch): Promise<SearchHistory> {
    const [newSearch] = await db.insert(searchHistory).values(search).returning();
    return newSearch;
  }

  async getSearchHistory(userId?: string): Promise<SearchHistory[]> {
    const query = userId
      ? db.select().from(searchHistory).where(eq(searchHistory.userId, userId))
      : db.select().from(searchHistory);
    
    return await query.orderBy(desc(searchHistory.createdAt)).limit(10);
  }

  // AI Recipe operations
  async getAIRecipesByMenu(menuName: string): Promise<AIRecipe[]> {
    return await db.select().from(aiRecipes).where(eq(aiRecipes.menuName, menuName));
  }

  async saveAIRecipes(recipes: InsertAIRecipe[]): Promise<AIRecipe[]> {
    return await db.insert(aiRecipes).values(recipes).returning();
  }
}

export const storage = new DatabaseStorage();
