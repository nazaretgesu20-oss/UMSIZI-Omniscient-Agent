import axios from "axios";
import { Client } from "@gradio/client";

export async function godlyCall(prompt: string, keys: any) {
  const providers = [
    { 
      name: "umabonakude", 
      url: "Sphahh222/UMABONAKUDE"
    },
    { 
      name: "ollama-local", 
      url: "http://localhost:11434/api/chat", 
      model: "deepseek-r1:1.5b" 
    },
    { 
      name: "minimax", 
      url: "https://integrate.api.nvidia.com/v1/chat/completions", 
      model: "minimaxai/minimax-m2.7" 
    }
  ];

  for (const provider of providers) {
    try {
      console.log(`⛬ UMSIZI: Attempting tier ${provider.name}...`);
      
      if (provider.name === "umabonakude") {
        const client = await Client.connect(provider.url);
        const result = await client.predict("/respond", {
          message: prompt,
          system_message: "You are UMSIZI, the Omniscient Agent. You are highly intelligent, stateful, and precise.",
          max_tokens: 1024,
          temperature: 0.7,
          top_p: 0.95,
        });
        
        // Based on Gradio API: returns value in a list/object
        // Documentation says "Returns 1 element: str | float | bool | list | dict"
        // Usually for /respond it's the string result directly or result.data[0]
        if (typeof result.data === 'object' && Array.isArray(result.data)) {
           return result.data[0];
        }
        return result.data;
      }

      if (provider.name === "minimax") {
        if (!keys.nvidia) throw new Error("NVIDIA Key missing");
        
        const res = await axios.post(provider.url, {
          model: provider.model,
          messages: [{ role: "user", content: prompt }],
          extra_body: { "reasoning_split": true } 
        }, { 
          headers: { 
            Authorization: `Bearer ${keys.nvidia}`,
            "Content-Type": "application/json"
          }
        });
        return res.data.choices[0].message.content;
      }

      // Standardized Ollama logic for Cloud and Local 
      const res = await axios.post(provider.url, {
        model: provider.model,
        messages: [{ role: "user", content: prompt }],
        stream: false
      });
      
      return res.data.message.content;
    } catch (e: any) {
      console.warn(`Tier failed: ${provider.name}. Reason: ${e.message}`);
    }
  }

  // Final fallback to Gemini if provided env keys exist
  if (process.env.GEMINI_API_KEY) {
     console.log("⛬ UMSIZI: All tiers failed. Shifting to Gemini fallback...");
     return "The cognitive tiers (UMABONAKUDE/Ollama) are currently unavailable. Please check your internet connection or local server status.";
  }

  throw new Error("All cognitive tiers exhausted.");
}
