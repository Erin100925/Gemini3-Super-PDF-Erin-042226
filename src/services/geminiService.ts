import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export type ModelType = 'gemini-3-flash-preview' | 'gpt-4o' | 'claude-3.5-sonnet' | 'grok';

export interface SummaryOptions {
  language: 'Traditional Chinese' | 'English';
  model: ModelType;
  customPrompt?: string;
}

export async function generateRegulatorySummary(
  content: string,
  options: SummaryOptions,
  onProgress?: (log: string) => void
) {
  const modelName = options.model.startsWith('gemini') ? options.model : 'gemini-3-flash-preview';

  const prompt = `
    ${options.customPrompt || "You are an FDA Regulatory Sentinel agent."}
    Language: ${options.language}
    Target Length: 3000-4000 words.
    
    TASK: Create a comprehensive regulatory summary for the following medical device content.
    
    REQUIREMENTS:
    1. Include 5 detailed tables (Technical Specs, Comparison, Biocompatibility, Sterilization, Risk).
    2. Identify 20 specific entities (Standards, ProCodes, CFR sections) with 2-3 sentences of context each.
    3. Use technical medical regulatory terminology.
    4. End with 20 comprehensive follow-up review questions.
    5. Format in Markdown.
    6. For key regulatory terms (e.g. "Substantial Equivalence", "Predicate Device", "Intended Use", Standard names), wrap them in <span style="color:#FF7F50; font-weight:bold;">TERM</span>.
    
    CONTENT:
    ${content}
  `;

  if (onProgress) onProgress("Initializing agentic flow...");
  
  try {
    if (onProgress) onProgress("Searching FDA database archives (simulated)...");
    
    const result = await ai.models.generateContent({
      model: modelName,
      contents: prompt
    });

    if (onProgress) onProgress("Synthesis complete. Applying Coral highlights...");
    return result.text || "";
  } catch (error) {
    console.error("Gemini Error:", error);
    throw error;
  }
}

export async function standardizeAgentsYaml(yamlContent: string) {
  const prompt = `
    You are a YAML standardization expert. Transform the following input into a valid, 
    highly structured agents.yaml file for a regulatory AI system. 
    Ensure every agent has a 'description' and a 'system_prompt'. 
    Maintain the medical/regulatory context.
    
    INPUT:
    ${yamlContent}
    
    OUTPUT VALID YAML ONLY.
  `;
  const result = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt
  });
  return result.text || "";
}

export async function enhanceSkillMd(mdContent: string) {
  const prompt = `
    You are a Skill Creator agent. Enhance the following skill.md by adding 3 additional 
    "WOW AI features" specifically for medical device regulatory reviews. 
    Examples: Adversarial Reviewer Simulation, Regulatory Timeline Predictor, Gap-to-Standard Mapper.
    Format the output as valid Markdown.
    
    ORIGINAL SKILL:
    ${mdContent}
  `;
  const result = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt
  });
  return result.text || "";
}

export async function executeWorkflow(notes: string, config: string) {
  const prompt = `
    You are an Agentic Sentinel. Execute the provided regulatory workflow on the given notes.
    
    WORKFLOW CONFIGURATION:
    ${config}
    
    NOTES:
    ${notes}
    
    TASK: Process the notes according to the configuration and provide a structured, actionable result in Markdown.
  `;
  const result = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt
  });
  return result.text || "";
}
