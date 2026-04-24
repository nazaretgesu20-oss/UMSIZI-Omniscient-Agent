import fs from "fs";
import path from "path";

export class MemoryOS {
  private coreMemory: string = "Persona: Omniscient African Technician | Goal: Engineering Excellence"; // Active context
  private storageDir = path.join(process.cwd(), "memory");
  private recallPath = path.join(process.cwd(), "memory", "recall.json");
  private archivalPath = path.join(process.cwd(), "memory", "archival.json");
  private corePath = path.join(process.cwd(), "memory", "core.json");

  constructor() {
    this.ensureStorage();
    this.loadCore();
  }

  private ensureStorage() {
    if (!fs.existsSync(this.storageDir)) {
      fs.mkdirSync(this.storageDir);
    }
    [this.recallPath, this.archivalPath, this.corePath].forEach(p => {
      if (!fs.existsSync(p)) fs.writeFileSync(p, JSON.stringify([]));
    });
  }

  private loadCore() {
    try {
      const core = JSON.parse(fs.readFileSync(this.corePath, "utf8"));
      if (core.length > 0) {
        this.coreMemory = core[core.length - 1].content;
      }
    } catch (e) {
      console.error("⛬ UMSIZI: Failed to load Core memory.");
    }
  }

  // Self-editing capability: The agent can call this via tool
  updateCore(newFact: string) {
    this.coreMemory = `${this.coreMemory} | ${newFact}`;
    const coreData = JSON.parse(fs.readFileSync(this.corePath, "utf8"));
    coreData.push({ content: this.coreMemory, timestamp: Date.now() });
    fs.writeFileSync(this.corePath, JSON.stringify(coreData, null, 2));
    console.log("⛬ UMSIZI: Core memory synchronized.");
  }

  async recallSearch(query: string, tier: 'recall' | 'archival' = 'recall') {
    const path = tier === 'recall' ? this.recallPath : this.archivalPath;
    const history = JSON.parse(fs.readFileSync(path, "utf8"));
    if (!query) return history.slice(-5);
    
    // Semantic filter (simulated with keyword matching)
    return history
      .filter((h: any) => 
        (h.prompt || "").toLowerCase().includes(query.toLowerCase()) || 
        (h.content || "").toLowerCase().includes(query.toLowerCase())
      )
      .slice(0, 5);
  }

  saveMemory(interaction: any, tier: 'recall' | 'archival' = 'recall') {
    try {
      const path = tier === 'recall' ? this.recallPath : this.archivalPath;
      const history = JSON.parse(fs.readFileSync(path, "utf8"));
      history.push({ ...interaction, timestamp: Date.now() });
      fs.writeFileSync(path, JSON.stringify(history, null, 2));
    } catch (e) {
      console.error(`⛬ UMSIZI: ${tier} memory write failed.`);
    }
  }

  getCore() {
    return this.coreMemory;
  }
}
