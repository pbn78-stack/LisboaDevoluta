import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBuildingSchema, insertReportSchema, updateBuildingSchema } from "../shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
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

  // Get all approved buildings (for public map) - must come before dynamic route
  app.get("/api/buildings/approved/all", async (req, res) => {
    try {
      const buildings = await storage.getAllApprovedBuildings();
      res.json(buildings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch approved buildings" });
    }
  });

  // Specific route for pending buildings - must come before dynamic route
  app.get("/api/buildings/pending", async (req, res) => {
    try {
      const buildings = await storage.getBuildingsByStatus("pending");
      res.json(buildings);
    } catch (error) {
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
  app.put("/api/buildings/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      console.log("Update building request:", { id, body: req.body });
      
      const updates = updateBuildingSchema.parse(req.body);
      console.log("Parsed updates:", updates);
      
      const updatedBuilding = await storage.updateBuilding(id, updates);
      if (!updatedBuilding) {
        return res.status(404).json({ error: "Building not found" });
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
  app.delete("/api/buildings/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteBuilding(id);
      if (!deleted) {
        return res.status(404).json({ error: "Building not found" });
      }
      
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
      const status = req.params.status as "pending" | "resolved" | "dismissed";
      if (!["pending", "resolved", "dismissed"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      
      const reports = await storage.getReportsByStatus(status);
      res.json(reports);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reports" });
    }
  });

  // Update report status
  app.put("/api/reports/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;
      const resolverId = 1; // TODO: Get from authentication
      
      if (!["resolved", "dismissed"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      
      const updatedReport = await storage.updateReportStatus(id, status, resolverId);
      if (!updatedReport) {
        return res.status(404).json({ error: "Report not found" });
      }
      
      res.json(updatedReport);
    } catch (error) {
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

  const httpServer = createServer(app);

  return httpServer;
}
