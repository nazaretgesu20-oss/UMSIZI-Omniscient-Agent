import express from "express";
import cors from "cors";
import path from "path";
import { createServer as createViteServer } from "vite";
import { umsiziRoute } from "./src/agents/router.ts";
import { vibeScrape } from "./src/tools/web-agent.ts";
import { MemoryOS } from "./src/agents/memory-os.ts";

async function startServer() {
  const app = express();
  const PORT = 3000;
  
  app.use(cors());
  app.use(express.json());

  const memoryOS = new MemoryOS();

  // Cognitive API Endpoints
  app.post("/api/chat", async (req, res) => {
    const { prompt, browserContext } = req.body;
    try {
      const keys = {
        nvidia: process.env.NVIDIA_API_KEY,
        ollama_cloud: process.env.OLLAMA_CLOUD_KEY,
        rtrvr: process.env.RTRVR_API_KEY,
      };
      
      const result = await umsiziRoute(prompt, keys, memoryOS, browserContext);
      
      // Save turn to RECALL memory
      memoryOS.saveMemory({ 
        prompt, 
        response: result.response,
        action: result.action,
        context: result.contextSummary
      }, 'recall');
      
      // Every turn also flows into ARCHIVAL for long-term depth
      memoryOS.saveMemory({ 
        prompt, 
        response: result.response 
      }, 'archival');
      
      res.json(result);
    } catch (error: any) {
      console.error("Cognitive error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/scrape", async (req, res) => {
    const { url, prompt } = req.body;
    try {
      const apiKey = process.env.RTRVR_API_KEY || "";
      const result = await vibeScrape(url, prompt, apiKey);
      res.json({ result });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/memory", async (req, res) => {
    const { query, tier } = req.query;
    try {
      const results = await memoryOS.recallSearch(query as string || "", (tier as any) || "recall");
      res.json({ results });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/status", async (req, res) => {
    try {
      const core = memoryOS.getCore();
      const recent = await memoryOS.recallSearch("", "recall");
      res.json({ core, recent });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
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
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`⛬ UMSIZI System Online at http://0.0.0.0:${PORT}`);
  });
}

startServer();
