import { Request, Response, NextFunction } from 'express';
import redis from '../config/redis';

export const cache = (ttl: number) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    // Only cache GET requests
    if (req.method !== 'GET') return next();

    const key = `cache:${req.originalUrl}`;
    
    try {
      const cachedData = await redis.get(key);
      if (cachedData) {
        return res.status(200).json(JSON.parse(cachedData));
      }

      // Override res.json to cache the response
      const originalJson = res.json.bind(res);
      res.json = (body) => {
        redis.setex(key, ttl, JSON.stringify(body));
        return originalJson(body);
      };

      next();
    } catch (error) {
      console.error('Cache error:', error);
      next();
    }
  };
};

export const clearCache = (pattern: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    next(); // Always call next
    
    // Clear cache after successful mutation
    res.on('finish', async () => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const keys = await redis.keys(`cache:${pattern}*`);
        if (keys && keys.length > 0) {
          await redis.del(...keys);
        }
      }
    });
  };
};
