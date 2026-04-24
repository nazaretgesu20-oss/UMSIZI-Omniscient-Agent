import axios from "axios";

export async function godlyCall(prompt: string, keys: any) {
  const providers = [
    { 
      name: "minimax", 
      url: "https://integrate.api.nvidia.com/v1/chat/completions", 
      model: "minimaxai/minimax-m2.7" 
    },
    { 
      name: "ollama-cloud", 
      url: "https://ollama.com/api/chat", 
      model: "gpt-oss:120b-cloud" 
    },
    { 
      name: "ollama-local", 
      url: "http://localhost:11434/api/chat", 
      model: "deepseek-r1:1.5b" 
    }
  ];

  for (const provider of providers) {
    try {
      console.log(`⛬ UMSIZI: Attempting tier ${provider.name}...`);
      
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
      }, provider.name === "ollama-cloud" && keys.ollama_cloud ? { 
        headers: { Authorization: `Bearer ${keys.ollama_cloud}` }
      } : {});
      
      return res.data.message.content;
    } catch (e: any) {
      console.warn(`Tier failed: ${provider.name}. Reason: ${e.message}`);
    }
  }

  // Final fallback to Gemini if provided env keys exist
  if (process.env.GEMINI_API_KEY) {
     console.log("⛬ UMSIZI: All tiers failed. Shifting to Gemini fallback...");
     // Note: In a real implementation this would call GoogleGenAI
     return "The cognitive tiers (NVIDIA/Ollama) are currently unavailable. Please check your API keys or local server status.";
  }

  throw new Error("All cognitive tiers exhausted.");
}
