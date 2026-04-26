import { UMSIZI_PERSONALITY } from "./umsizi-personality.ts";
import { vibeScrape } from "../tools/web-agent.ts";
import { godlyCall } from "./cognitive-provider.ts";

export async function umsiziRoute(input: string, keys: any, memory: any, browserContext: any = null) {
  // 1. Initial reasoning heartbeat: Does UMSIZI need deep recall or browser interaction?
  const coreContext = memory.getCore();
  console.log("⛬ UMSIZI: Heartbeat active. Analyzing tiers...");

  const planPrompt = `
  ${UMSIZI_PERSONALITY}
  CURRENT CORE MEMORY: ${coreContext}
  BROWSER_STATE: ${browserContext ? JSON.stringify({ url: browserContext.url, title: browserContext.title, domCount: browserContext.dom?.length }) : "No active page context"}
  USER: ${input}
  TASK: Determine if you need to SEARCH deep memories (ARCHIVAL), SCRAPE a URL, BROWSER_ACTION (if DOM provided), or REPLY directly. 
  Reply strictly in one of these formats:
  - ARCHIVAL_SEARCH: <query>
  - SCRAPE: <url> | <instructions>
  - BROWSER_EXECUTE: <brief plan>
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
  else if (planResponse.startsWith("BROWSER_EXECUTE:")) {
    actionTaken = `Browser Planning: ${planResponse.replace("BROWSER_EXECUTE:", "").trim()}`;
  }

  // 2. Final response loop with tiered context
  const finalPrompt = `
  ${UMSIZI_PERSONALITY}
  CORE MEMORY (RAM): ${coreContext}
  ACTION TAKEN: ${actionTaken}
  PAGE_CONTEXT: ${browserContext ? JSON.stringify(browserContext.dom) : "None"}
  SCREENSHOT_ATTACHED: ${browserContext?.screenshot ? "YES" : "NO"}
  RECALLED CONTEXT (If any):
  ${context}

  USER: ${input}
  ANSWER AS UMSIZI:
  - Integrate context with precision.
  - If you see valid elements in PAGE_CONTEXT, and the user wants to act, output a BROWSER_ACTION JSON block.
  - If you learned something permanent, wrap it in <update_core>Fact</update_core>.
  `;

  const finalAnswer = await godlyCall(finalPrompt, keys);

  // 3. Post-processing
  if (finalAnswer.includes("<update_core>")) {
    const fact = finalAnswer.match(/<update_core>(.*?)<\/update_core>/)?.[1];
    if (fact) memory.updateCore(fact);
  }

  // Extract browser action if present
  let browserAction = null;
  if (finalAnswer.includes("```json") || finalAnswer.includes("{ \"action\":")) {
    try {
      const jsonStr = finalAnswer.match(/\{[\s\S]*?\}/)?.[0];
      if (jsonStr) browserAction = JSON.parse(jsonStr);
    } catch (e) {
       console.warn("⛬ UMSIZI: Failed to parse action block.");
    }
  }

  return {
    response: finalAnswer,
    action: actionTaken,
    browserAction: browserAction,
    contextSummary: context ? context.substring(0, 200) + "..." : "Local Reasoning"
  };
}
