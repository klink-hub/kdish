import NodeCache from 'node-cache';

// LRU Cache with TTL configuration
class CacheManager {
  private cache: NodeCache;
  private maxSize: number;
  private usageOrder: Map<string, number>;
  private accessCounter: number;

  constructor(maxSize: number = 1000, ttlSeconds: number = 3600) {
    this.cache = new NodeCache({
      stdTTL: ttlSeconds, // Default TTL: 1 hour
      checkperiod: 120,   // Check for expired keys every 2 minutes
      useClones: false,   // Don't clone objects for better performance
      deleteOnExpire: true
    });
    
    this.maxSize = maxSize;
    this.usageOrder = new Map();
    this.accessCounter = 0;

    // Set up cleanup on expired keys
    this.cache.on('expired', (key: string) => {
      this.usageOrder.delete(key);
    });

    this.cache.on('del', (key: string) => {
      this.usageOrder.delete(key);
    });
  }

  // Get value from cache with LRU tracking
  get<T>(key: string): T | undefined {
    const value = this.cache.get<T>(key);
    if (value !== undefined) {
      // Update access order for LRU
      this.usageOrder.set(key, ++this.accessCounter);
    }
    return value;
  }

  // Set value in cache with LRU eviction
  set<T>(key: string, value: T, ttl?: number): boolean {
    // Check if we need to evict based on LRU
    this.evictIfNecessary();
    
    const success = ttl ? this.cache.set(key, value, ttl) : this.cache.set(key, value);
    if (success) {
      this.usageOrder.set(key, ++this.accessCounter);
    }
    return success;
  }

  // Check if key exists
  has(key: string): boolean {
    return this.cache.has(key);
  }

  // Delete specific key
  delete(key: string): number {
    this.usageOrder.delete(key);
    return this.cache.del(key) || 0;
  }

  // Clear all cache
  clear(): void {
    this.cache.flushAll();
    this.usageOrder.clear();
    this.accessCounter = 0;
  }

  // Get cache statistics
  getStats() {
    const stats = this.cache.getStats();
    return {
      ...stats,
      size: this.cache.keys().length,
      maxSize: this.maxSize,
      accessCounter: this.accessCounter
    };
  }

  // LRU eviction logic
  private evictIfNecessary(): void {
    const currentSize = this.cache.keys().length;
    
    if (currentSize >= this.maxSize) {
      // Find least recently used key
      let lruKey = '';
      let lruAccess = Infinity;
      
      for (const [key, accessTime] of Array.from(this.usageOrder.entries())) {
        if (accessTime < lruAccess && this.cache.has(key)) {
          lruAccess = accessTime;
          lruKey = key;
        }
      }
      
      if (lruKey) {
        this.cache.del(lruKey);
        this.usageOrder.delete(lruKey);
      }
    }
  }

  // Set custom TTL for specific cache type
  setWithCustomTTL<T>(key: string, value: T, ttlSeconds: number): boolean {
    this.evictIfNecessary();
    const success = this.cache.set(key, value, ttlSeconds);
    if (success) {
      this.usageOrder.set(key, ++this.accessCounter);
    }
    return success;
  }
}

// Create different cache instances for different data types
export const searchCache = new CacheManager(500, 1800); // 30 minutes TTL for search results
export const recipeCache = new CacheManager(200, 3600); // 1 hour TTL for recipes
export const dramaCache = new CacheManager(300, 7200);  // 2 hours TTL for drama info
export const travelCache = new CacheManager(150, 10800); // 3 hours TTL for travel data

// Cache key generators
export const generateCacheKey = {
  search: (drama: string, menu: string) => `search:${drama.toLowerCase()}:${menu.toLowerCase()}`,
  recipe: (recipeName: string) => `recipe:${recipeName.toLowerCase()}`,
  drama: (dramaName: string) => `drama:${dramaName.toLowerCase()}`,
  travel: (location: string) => `travel:${location.toLowerCase()}`,
  expressions: (dramaName: string) => `expressions:${dramaName.toLowerCase()}`
};

export default CacheManager;