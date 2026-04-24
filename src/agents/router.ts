import { UMSIZI_PERSONALITY } from "./umsizi-personality.ts";
import { vibeScrape } from "../tools/web-agent.ts";
import { godlyCall } from "./cognitive-provider.ts";

export async function umsiziRoute(input: string, keys: any, memory: any) {
  // 1. Initial reasoning heartbeat: Does UMSIZI need deep recall?
  const coreContext = memory.getCore();
  console.log("⛬ UMSIZI: Heartbeat active. Analyzing tiers...");

  const planPrompt = `
  ${UMSIZI_PERSONALITY}
  CURRENT CORE MEMORY: ${coreContext}
  USER: ${input}
  TASK: Determine if you need to SEARCH deep memories (ARCHIVAL), SCRAPE a URL, or REPLY directly. 
  Reply strictly in one of these formats:
  - ARCHIVAL_SEARCH: <query>
  - SCRAPE: <url> | <instructions>
  - REPLY: <direct answer>
  `;

  const planResponse = await godlyCall(planPrompt, keys);
  
  let context = "";
  let actionTaken = "Direct Response";

  if (planResponse.startsWith("ARCHIVAL_SEARCH:")) {
    const query = planResponse.replace("ARCHIVAL_SEARCH:", "").trim();
    console.log(`⛬ UMSIZI: Accessing Cold Storage -> ${query}`);
    const results = await memory.recallSearch(query, 'archival');
    context = results.map((r: any) => r.response).join("\n---\n");
    actionTaken = `Deep Memory Recall: ${query}`;
  } 
  else if (planResponse.startsWith("SCRAPE:")) {
    const parts = planResponse.replace("SCRAPE:", "").split("|");
    const url = parts[0]?.trim();
    const instructions = parts[1]?.trim() || "Extract general content";
    console.log(`⛬ UMSIZI: Executing Scrape -> ${url}`);
    context = await vibeScrape(url, instructions, keys.rtrvr);
    actionTaken = `Live Web Scrape: ${url}`;
  }

  // 2. Final response loop with tiered context
  const finalPrompt = `
  ${UMSIZI_PERSONALITY}
  CORE MEMORY (RAM): ${coreContext}
  ACTION TAKEN: ${actionTaken}
  RECALLED CONTEXT (If any):
  ${context}

  USER: ${input}
  ANSWER AS UMSIZI:
  - Integrate context with precision.
  - If you learned something permanent, wrap it in <update_core>Fact</update_core>.
  `;

  const finalAnswer = await godlyCall(finalPrompt, keys);

  // 3. Self-editing check
  if (finalAnswer.includes("<update_core>")) {
    const fact = finalAnswer.match(/<update_core>(.*?)<\/update_core>/)?.[1];
    if (fact) memory.updateCore(fact);
  }

  return {
    response: finalAnswer,
    action: actionTaken,
    contextSummary: context ? context.substring(0, 200) + "..." : "Local Reasoning"
  };
}
