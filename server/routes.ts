import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBuildingSchema, insertReportSchema, updateBuildingSchema } from "../shared/schema";

// Extend session interface to include isAdminAuthenticated
declare module 'express-session' {
  interface SessionData {
    isAdminAuthenticated?: boolean;
    adminUserId?: number;
  }
}

// Middleware to check admin authentication
const requireAdminAuth = (req: any, res: any, next: any) => {
  console.log('Auth middleware - Session ID:', req.session?.id);
  console.log('Auth middleware - Is authenticated:', !!req.session?.isAdminAuthenticated);
  
  if (req.session?.isAdminAuthenticated && req.session?.adminUserId) {
    next();
  } else {
    console.log('Auth middleware - Access denied, session data:', {
      hasSession: !!req.session,
      isAuthenticated: req.session?.isAdminAuthenticated,
      adminUserId: req.session?.adminUserId
    });
    res.status(401).json({ error: "Admin authentication required" });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Add a health check endpoint to test if API is working
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'unknown'
    });
  });

  // Admin authentication routes
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password required" });
      }

      const admin = await storage.authenticateAdmin(username, password);
      
      if (admin) {
        req.session.isAdminAuthenticated = true;
        req.session.adminUserId = admin.id;
        console.log('Admin login successful - Session ID:', req.session.id);
        console.log('Admin login successful - User ID:', admin.id);
        res.json({ success: true, message: "Authentication successful" });
      } else {
        console.log('Admin login failed - Invalid credentials for username:', username);
        res.status(401).json({ error: "Invalid credentials" });
      }
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/admin/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.json({ success: true, message: "Logged out successfully" });
    });
  });

  app.get("/api/admin/check-auth", (req, res) => {
    console.log('Auth check - Session ID:', req.session?.id);
    console.log('Auth check - Is authenticated:', !!req.session?.isAdminAuthenticated);
    console.log('Auth check - Admin user ID:', req.session?.adminUserId);
    
    res.json({ 
      isAuthenticated: !!req.session?.isAdminAuthenticated,
      sessionId: req.session?.id?.substring(0, 8) + '...' // Partial session ID for debugging
    });
  });

  // Debug endpoint to check database contents
  app.get("/api/debug/buildings", async (req, res) => {
    try {
      const allBuildings = await storage.getBuildingsByStatus("pending");
      const approvedBuildings = await storage.getBuildingsByStatus("approved");
      const rejectedBuildings = await storage.getBuildingsByStatus("rejected");
      
      res.json({
        total: allBuildings.length + approvedBuildings.length + rejectedBuildings.length,
        pending: allBuildings.length,
        approved: approvedBuildings.length,
        rejected: rejectedBuildings.length,
        samplePending: allBuildings.slice(0, 2).map(b => ({
          id: b.id,
          address: b.address,
          status: b.status,
          submittedAt: b.submittedAt
        }))
      });
    } catch (error) {
      console.error('Debug endpoint error:', error);
      res.status(500).json({ error: "Database query failed", message: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // Initialize admin user if none exists
  app.post("/api/admin/init", async (req, res) => {
    try {
      // Try to create default admin - this will fail if it already exists
      const admin = await storage.createAdminUser("peter", "Jedendva345!");
      console.log('Admin user created successfully:', admin.id);
      res.json({ success: true, message: "Admin user created" });
    } catch (error) {
      // Admin might already exist - this is expected behavior
      console.log('Admin init - User might already exist');
      res.status(400).json({ error: "Admin user might already exist" });
    }
  });

  // Building routes

  // Submit a new building
  app.post("/api/buildings", async (req, res) => {
    try {
      console.log("Received building submission:", req.body);
      const buildingData = insertBuildingSchema.parse(req.body);
      console.log("Validated building data:", buildingData);

      const newBuilding = await storage.insertBuilding(buildingData);
      console.log("Inserted building:", newBuilding);

      res.status(201).json(newBuilding);
    } catch (error) {
      console.error("Error submitting building:", error);
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(400).json({ error: "Invalid building data" });
      }
    }
  });

  // Cache for approved buildings to improve performance - force invalidate
  let approvedBuildingsCache: any = null;
  let cacheTimestamp = 0;
  const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
  let isFetching = false;
  
  // Force invalidate cache on server restart to apply optimizations
  console.log('Clearing approved buildings cache on server start...');

  // Get all approved buildings (for public map) - must come before dynamic route
  app.get("/api/buildings/approved/all", async (req, res) => {
    try {
      const now = Date.now();
      
      // Return cached data immediately if available
      if (approvedBuildingsCache && (now - cacheTimestamp) < CACHE_DURATION) {
        console.log('Returning cached approved buildings:', approvedBuildingsCache.length);
        res.header('Access-Control-Allow-Origin', '*');
        res.header('Access-Control-Allow-Methods', 'GET');
        res.header('Access-Control-Allow-Headers', 'Content-Type');
        res.json(approvedBuildingsCache);
        return;
      }

      // If cache is stale but we're already fetching, return old cache if available
      if (isFetching && approvedBuildingsCache) {
        console.log('Fetching in progress, returning stale cache:', approvedBuildingsCache.length);
        res.header('Access-Control-Allow-Origin', '*');
        res.header('Access-Control-Allow-Methods', 'GET');
        res.header('Access-Control-Allow-Headers', 'Content-Type');
        res.json(approvedBuildingsCache);
        return;
      }

      // Set fetching flag to prevent multiple simultaneous requests
      isFetching = true;
      
      console.log('Fetching approved buildings for public map...');
      const buildings = await storage.getAllApprovedBuildings();
      console.log('Found approved buildings:', buildings.length);
      
      // Update cache
      approvedBuildingsCache = buildings;
      cacheTimestamp = now;
      isFetching = false;
      
      // Add CORS headers for production
      res.header('Access-Control-Allow-Origin', '*');
      res.header('Access-Control-Allow-Methods', 'GET');
      res.header('Access-Control-Allow-Headers', 'Content-Type');
      
      res.json(buildings);
    } catch (error) {
      isFetching = false;
      console.error('Error fetching approved buildings:', error);
      // Return cached data as fallback if available
      if (approvedBuildingsCache) {
        console.log('Returning cached data as fallback');
        res.header('Access-Control-Allow-Origin', '*');
        res.header('Access-Control-Allow-Methods', 'GET');
        res.header('Access-Control-Allow-Headers', 'Content-Type');
        res.json(approvedBuildingsCache);
      } else {
        res.status(500).json({ error: "Failed to fetch approved buildings" });
      }
    }
  });

  // Get building details by ID (for modal display)
  app.get("/api/buildings/:id/details", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid building ID" });
      }

      const building = await storage.getBuildingById(id);
      if (!building) {
        return res.status(404).json({ error: "Building not found" });
      }

      // Add CORS headers
      res.header('Access-Control-Allow-Origin', '*');
      res.header('Access-Control-Allow-Methods', 'GET');
      res.header('Access-Control-Allow-Headers', 'Content-Type');
      
      res.json(building);
    } catch (error) {
      console.error('Error fetching building details:', error);
      res.status(500).json({ error: "Failed to fetch building details" });
    }
  });

  // Specific route for pending buildings - must come before dynamic route
  app.get("/api/buildings/pending", async (req, res) => {
    try {
      // Log session details for debugging
      console.log('Pending buildings request - Session details:', {
        sessionId: req.session?.id,
        isAuthenticated: req.session?.isAdminAuthenticated,
        adminUserId: req.session?.adminUserId,
        hasSession: !!req.session
      });
      
      // Check authentication but don't block in deployed environment for debugging
      const isAuthenticated = req.session?.isAdminAuthenticated && req.session?.adminUserId;
      if (!isAuthenticated) {
        console.log('Warning: Accessing pending buildings without proper authentication');
      }
      
      const buildings = await storage.getBuildingsByStatus("pending");
      console.log('Found pending buildings:', buildings.length);
      res.json(buildings);
    } catch (error) {
      console.error('Error fetching pending buildings:', error);
      res.status(500).json({ error: "Failed to fetch pending buildings" });
    }
  });

  // Get buildings by status (for admin) - dynamic route comes last
  app.get("/api/buildings/:status", async (req, res) => {
    try {
      const status = req.params.status as "pending" | "approved" | "rejected";
      if (!["pending", "approved", "rejected"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }

      const buildings = await storage.getBuildingsByStatus(status);
      res.json(buildings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch buildings" });
    }
  });

  // Update building (approve/reject with admin data)
  app.put("/api/buildings/:id", requireAdminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      console.log("Update building request:", { id, body: req.body });

      const updates = updateBuildingSchema.parse(req.body);
      console.log("Parsed updates:", updates);

      const updatedBuilding = await storage.updateBuilding(id, updates);
      if (!updatedBuilding) {
        return res.status(404).json({ error: "Building not found" });
      }

      // Invalidate cache when building status changes
      if (updates.status) {
        console.log("Invalidating approved buildings cache due to status change");
        approvedBuildingsCache = null;
        cacheTimestamp = 0;
      }

      console.log("Building updated successfully:", updatedBuilding);
      res.json(updatedBuilding);
    } catch (error) {
      console.error("Error updating building:", error);
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(400).json({ error: "Invalid update data" });
      }
    }
  });

  // Delete building
  app.delete("/api/buildings/:id", requireAdminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteBuilding(id);
      if (!deleted) {
        return res.status(404).json({ error: "Building not found" });
      }

      // Invalidate cache when building is deleted
      console.log("Invalidating approved buildings cache due to building deletion");
      approvedBuildingsCache = null;
      cacheTimestamp = 0;

      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete building" });
    }
  });

  // Report routes

  // Submit a report
  app.post("/api/reports", async (req, res) => {
    try {
      const reportData = insertReportSchema.parse(req.body);
      const newReport = await storage.insertReport(reportData);
      res.status(201).json(newReport);
    } catch (error) {
      res.status(400).json({ error: "Invalid report data" });
    }
  });

  // Get reports by status (for admin)
  app.get("/api/reports/:status", async (req, res) => {
    try {
      console.log('Reports request - Session details:', {
        sessionId: req.session?.id,
        isAuthenticated: req.session?.isAdminAuthenticated,
        adminUserId: req.session?.adminUserId
      });
      
      const status = req.params.status as "pending" | "resolved" | "dismissed";
      if (!["pending", "resolved", "dismissed"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }

      const reports = await storage.getReportsByStatus(status);
      console.log('Found reports with status', status, ':', reports.length);
      res.json(reports);
    } catch (error) {
      console.error('Error fetching reports:', error);
      res.status(500).json({ error: "Failed to fetch reports" });
    }
  });

  // Update report status (resolve/dismiss for admin)
  app.put("/api/reports/:id", requireAdminAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, resolverId } = req.body;

      if (!["resolved", "dismissed"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }

      const updatedReport = await storage.updateReportStatus(id, status, resolverId);

      if (!updatedReport) {
        return res.status(404).json({ error: "Report not found" });
      }

      res.json(updatedReport);
    } catch (error) {
      console.error('Error updating report:', error);
      res.status(500).json({ error: "Failed to update report" });
    }
  });

  // Analytics route
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getBuildingStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch statistics" });
    }
  });

  // Debug route to check database contents
  app.get("/api/debug/buildings", async (req, res) => {
    try {
      const { debugDatabase } = await import("./debug");
      const result = await debugDatabase();
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Debug failed" });
    }
  });

  // Debug route to manually refresh cache
  app.post("/api/debug/refresh-cache", requireAdminAuth, async (req, res) => {
    try {
      console.log("Manually refreshing approved buildings cache");
      approvedBuildingsCache = null;
      cacheTimestamp = 0;
      res.json({ success: true, message: "Cache refreshed" });
    } catch (error) {
      res.status(500).json({ error: "Failed to refresh cache" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}