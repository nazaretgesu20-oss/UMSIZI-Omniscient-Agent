import axios from "axios";

/**
 * rtrvr.ai: DOM-native scraping that bypasses blocks.
 */
export async function vibeScrape(url: string, prompt: string, apiKey: string) {
  if (!apiKey) throw new Error("RTRVR API Key missing.");
  try {
    const res = await axios.post("https://api.rtrvr.ai/agent", {
      url,
      prompt, // e.g., "Extract all product prices and stock levels"
      cookie_sync: true // Uses your logged-in session for protected sites 
    }, { 
      headers: { 
        "X-API-KEY": apiKey,
        "Content-Type": "application/json"
      }
    });
    return JSON.stringify(res.data.structured_data, null, 2);
  } catch (error: any) {
    console.error("Web Scrape Error:", error.message);
    throw new Error(`Web transformation failed: ${error.message}`);
  }
}
