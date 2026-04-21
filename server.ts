import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { exec } from "child_process";
import { promisify } from "util";
import { readFileSync } from "fs";
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, where, getDocs, updateDoc, doc, addDoc, serverTimestamp } from 'firebase/firestore';

const execAsync = promisify(exec);

// Load Firebase Config for background tasks
const firebaseConfig = JSON.parse(readFileSync(path.join(process.cwd(), "firebase-applet-config.json"), "utf8"));
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

import { appendFileSync } from "fs";

const log = (msg: string) => {
  const line = `[${new Date().toISOString()}] ${msg}\n`;
  appendFileSync(path.join(process.cwd(), "server_logs.txt"), line);
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Helper to generate a batch of data via Python
  const generateBatch = async (count: number = 1) => {
    try {
      log(`Calling generator.py for ${count} items...`);
      const { stdout } = await execAsync("python3 generator.py");
      const dataList = JSON.parse(stdout);
      
      const itemsToSave = dataList.slice(0, count);
      
      for (const newItem of itemsToSave) {
        await addDoc(collection(db, 'deliveries'), {
          ...newItem,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        log(`Success: Saved delivery ${newItem.hexId}`);
      }
    } catch (error: any) {
      log(`Error in generateBatch: ${error.message}`);
    }
  };

  // Generate initial batch on startup
  try {
    log("Server starting - generating initial data");
    await generateBatch(1);
  } catch (e) {
    log(`Startup generation failed: ${e}`);
  }

  let quotaErrorDetected = false;

  // Background Simulation Logic
  const runSimulation = async () => {
    if (quotaErrorDetected) {
      log("Simulation paused: Quota error previously detected.");
      return;
    }
    
    try {
      const q = query(collection(db, 'deliveries'), where('status', '==', 'in_transit'));
      const snapshot = await getDocs(q);
      
      log(`Simulation cycle: Processing ${snapshot.size} deliveries`);
      
      // Process only 2 items to save quota
      const docs = snapshot.docs.slice(0, 2);
      
      for (const d of docs) {
        const delivery = { id: d.id, ...d.data() } as any;
        
        if (!delivery.currentPos || delivery.status !== 'in_transit') continue;

        try {
          const { stdout } = await execAsync(`echo '${JSON.stringify(delivery)}' | python3 compute_movement.py`);
          if (!stdout.trim()) continue;
          
          const updated = JSON.parse(stdout);
          
          await updateDoc(doc(db, 'deliveries', d.id), {
            currentPos: updated.currentPos,
            status: updated.status,
            updatedAt: serverTimestamp()
          });
        } catch (e: any) {
          if (e.message.includes("Quota exceeded") || e.message.includes("8 RESOURCE_EXHAUSTED")) {
            quotaErrorDetected = true;
            log("CRITICAL: Quota exceeded during movement update. Pausing simulation.");
            break;
          }
          log(`Error moving ${d.id}: ${e.message}`);
        }
      }

      if (!quotaErrorDetected && Math.random() < 0.05) {
        log("Auto-generator triggered by probability");
        await generateBatch(1);
      }

    } catch (error: any) {
      if (error.message.includes("Quota exceeded") || error.message.includes("8 RESOURCE_EXHAUSTED")) {
        quotaErrorDetected = true;
        log("CRITICAL: Quota exceeded during fetch. Pausing simulation.");
      } else {
        log(`Simulation loop error: ${error.message}`);
      }
    }
  };

  setInterval(runSimulation, 60000);

  // Health check
  app.get("/health", (req, res) => {
    res.json({ status: "ok", quotaError: quotaErrorDetected, time: new Date().toISOString() });
  });

  // API Route that computes next movement step via Python
  app.post("/api/compute-step", async (req, res) => {
    try {
      const delivery = req.body;
      const { stdout } = await execAsync(`echo '${JSON.stringify(delivery)}' | python3 compute_movement.py`);
      const updatedDelivery = JSON.parse(stdout);
      res.json(updatedDelivery);
    } catch (error) {
      console.error("Error computing movement:", error);
      res.status(500).json({ error: "Failed to compute movement via Python" });
    }
  });

  app.get("/api/debug-db", async (req, res) => {
    try {
      const q = query(collection(db, 'deliveries'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.json({ count: snapshot.size, data });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Critical server failure:", err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});
