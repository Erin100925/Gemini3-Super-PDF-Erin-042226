import React, { useState, useEffect } from 'react';
import { 
  Upload, Wand2, Calculator, CheckCircle, Download, FileText, 
  Settings, Activity, Search, Database, Zap, Cpu, Layers, 
  MessageSquare, Globe, AlertCircle, ChevronRight, Play, Server
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { PDFDocument } from 'pdf-lib';
import { generateRegulatorySummary, ModelType } from './services/geminiService';
import { WowVisuals } from './components/WowVisuals';
import { cn } from './lib/utils';

export default function App() {
  // Navigation & Config
  const [activeTab, setActiveTab] = useState<'Device Ingestion' | 'FDA Intelligence' | 'Reviewer Guidance' | 'Skill Workspace' | 'Live Dashboard'>('Device Ingestion');
  const [language, setLanguage] = useState<'Traditional Chinese' | 'English'>('Traditional Chinese');
  const [model, setModel] = useState<ModelType>('gemini-3-flash-preview');
  const [palette, setPalette] = useState('Living Coral (Default)');
  const [wowEffect, setWowEffect] = useState('Holographic Scan');
  const [globalPrompt, setGlobalPrompt] = useState('You are an FDA Regulatory Sentinel agent analyzing specific medical device context.');

  // Ingestion State
  const [pdfPages, setPdfPages] = useState<number[]>([]);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [inputContent, setInputContent] = useState('');
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [summaryResult, setSummaryResult] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [activeWow, setActiveWow] = useState(false);
  const [logs, setLogs] = useState<string[]>(['> System initialized. Data Grid online.', '> Core sentinel standing by...']);
  
  const addLog = (msg: string) => setLogs(prev => [...prev.slice(-3), `> ${msg}`]);

  // Skill Workspace State
  const [agentsYaml, setAgentsYaml] = useState('');
  const [skillMd, setSkillMd] = useState('');
  const [useSkillLogic, setUseSkillLogic] = useState(false);
  const [notes, setNotes] = useState('');
  const [executionResult, setExecutionResult] = useState('');

  const [showComparison, setShowComparison] = useState(false);
  const [pageRangeInput, setPageRangeInput] = useState('');

  useEffect(() => {
    // Load defaults
    fetch('/agents.yaml').then(res => res.text()).then(t => setAgentsYaml(t));
    fetch('/skill.md').then(res => res.text()).then(t => setSkillMd(t));
  }, []);

  const handleStandardizeYaml = async () => {
    setIsExecuting(true);
    addLog('Agents optimization in progress...');
    try {
      const res = await (await import('./services/geminiService')).standardizeAgentsYaml(agentsYaml);
      setAgentsYaml(res);
      addLog('Agents.yaml modernized.');
    } catch (err) {
      addLog('Optimization error.');
    } finally {
      setIsExecuting(false);
    }
  };

  const handleEnhanceSkill = async () => {
    setIsExecuting(true);
    addLog('Injecting WOW features into skill engine...');
    try {
      const res = await (await import('./services/geminiService')).enhanceSkillMd(skillMd);
      setSkillMd(res);
      addLog('Skill logic enhanced (3 modules added).');
    } catch (err) {
      addLog('Enhancement failure.');
    } finally {
      setIsExecuting(false);
    }
  };

  const handleTransform = async () => {
    if (!inputContent) return;
    setIsExecuting(true);
    addLog('Synthesizing regulatory intelligence...');
    
    try {
      const result = await generateRegulatorySummary(inputContent, {
        language,
        model,
        customPrompt: globalPrompt
      }, (log) => addLog(log));
      
      setSummaryResult(result);
      setActiveWow(true);
      setActiveTab('FDA Intelligence');
    } catch (err) {
      addLog('Fail: Sentiment analysis timeout.');
    } finally {
      setIsExecuting(false);
    }
  };

  const handleExecute = async () => {
    if (!notes) return;
    setIsExecuting(true);
    addLog('Executing agentic workflow...');
    try {
      const res = await (await import('./services/geminiService')).executeWorkflow(notes, useSkillLogic ? skillMd : agentsYaml);
      setExecutionResult(res);
      setActiveWow(true);
      addLog('Execution successful.');
    } catch (err) {
      addLog('Execution error.');
    } finally {
      setIsExecuting(false);
    }
  };

  const togglePage = (p: number) => {
    setSelectedPages(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);
  };

  const handleClearSelection = () => {
    setSelectedPages([]);
    setPageRangeInput('');
    addLog('Selection cleared.');
  };

  const applyPageRange = () => {
    if (!pageRangeInput.trim()) return;
    
    const pages = new Set<number>();
    const parts = pageRangeInput.split(',').map(p => p.trim());
    
    parts.forEach(part => {
      if (part.includes('-')) {
        const [startStr, endStr] = part.split('-');
        const start = parseInt(startStr);
        const end = parseInt(endStr);
        if (!isNaN(start) && !isNaN(end)) {
          const s = Math.min(start, end);
          const e = Math.max(start, end);
          for (let i = s; i <= e; i++) {
            if (pdfPages.includes(i)) pages.add(i);
          }
        }
      } else {
        const num = parseInt(part);
        if (!isNaN(num) && pdfPages.includes(num)) pages.add(num);
      }
    });

    const newSelection = Array.from(pages).sort((a,b) => a - b);
    setSelectedPages(newSelection);
    addLog(`Manual range applied: ${newSelection.length} pages matched.`);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    addLog(`Ingesting: ${file.name}`);
    
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const arrayBuffer = ev.target?.result as ArrayBuffer;
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pageCount = pdfDoc.getPageCount();
      const pages = Array.from({ length: pageCount }, (_, i) => i + 1);
      setPdfPages(pages);
      setSelectedPages(pages);
      
      // Store base64 for server-side processing
      const base64 = btoa(new Uint8Array(arrayBuffer).reduce((data, byte) => data + String.fromCharCode(byte), ''));
      setFileBase64(`data:application/pdf;base64,${base64}`);
      setInputContent(`[PDF DOCUMENT ATTACHED: ${file.name} - ${pageCount} pages]`);
      addLog(`Indexed ${pageCount} pages for extraction.`);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDownloadTrimmedPdf = async () => {
    if (!fileBase64) return;
    addLog('Calling Python PDF Backend...');
    try {
      const res = await fetch('/api/trim-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
           pages: selectedPages,
           content: fileBase64
        })
      });
      
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'SmartMed_Python_Trimmed.pdf';
        a.click();
        addLog('Python Trim Complete. Document downloaded.');
      }
    } catch (err) {
      addLog('Backend processing failed.');
    }
  };

  const handleDownload = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
  };

  return (
    <div className="flex flex-col h-screen w-full font-sans data-grid overflow-hidden">
      <WowVisuals effect={wowEffect} isActive={activeWow} onComplete={() => setActiveWow(false)} />
      
      {/* Structural Header */}
      <header className="h-[60px] border-b border-[#141414] bg-white flex items-center justify-between px-8 z-20">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-[#141414] text-white flex items-center justify-center font-bold text-xl">S</div>
            <div className="w-10 h-10 bg-[#FF7F50] text-white flex items-center justify-center font-bold text-xl">M</div>
          </div>
          <div>
            <h1 className="font-serif italic font-black text-2xl tracking-tighter leading-none">SmartMed 5.0</h1>
            <p className="label-micro mt-1">Regulatory Sentinel :: Mission Control</p>
          </div>
        </div>
        
        <div className="flex items-center gap-8">
          <div className="hidden md:flex gap-6">
             <div className="flex flex-col items-end">
                <span className="label-micro">Core Model</span>
                <span className="text-[10px] font-bold">{model}</span>
             </div>
             <div className="flex flex-col items-end">
                <span className="label-micro">Sentinel State</span>
                <span className={cn("text-[10px] font-bold flex items-center gap-1", isExecuting ? "text-orange-500" : "text-green-600")}>
                  {isExecuting ? <Activity className="w-2.5 h-2.5 animate-spin"/> : <CheckCircle className="w-2.5 h-2.5"/>}
                  {isExecuting ? 'Synthesizing...' : 'Standing By'}
                </span>
             </div>
          </div>
          <button className="bg-[#141414] text-white px-4 py-2 hover:bg-[#FF7F50] transition-colors font-bold text-xs">
            LINK_SYSTEM_v5
          </button>
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden">
        {/* Navigation Rail */}
        <nav className="w-16 border-r border-[#141414] flex flex-col items-center py-6 gap-6 bg-white shrink-0">
          {[
            { id: 'Device Ingestion', icon: <Upload className="w-5 h-5"/> },
            { id: 'FDA Intelligence', icon: <FileText className="w-5 h-5"/> },
            { id: 'Reviewer Guidance', icon: <Search className="w-5 h-5"/> },
            { id: 'Skill Workspace', icon: <Database className="w-5 h-5"/> },
            { id: 'Live Dashboard', icon: <Activity className="w-5 h-5"/> }
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                "w-10 h-10 flex items-center justify-center transition-all",
                activeTab === item.id ? "bg-[#141414] text-white rotate-90" : "hover:bg-gray-100 opacity-40 hover:opacity-100"
              )}
              title={item.id}
            >
              {item.icon}
            </button>
          ))}
        </nav>

        {/* Workspace Arity */}
        <div className="flex-1 flex overflow-hidden">
           {/* Detailed Sidebar Panel */}
           <aside className="w-72 border-r border-[#141414] p-6 flex flex-col gap-8 bg-[#fdfdfd] overflow-y-auto shrink-0">
              <div className="space-y-6">
                <div>
                  <h3 className="panel-header">Sentinel Parameters</h3>
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <p className="label-micro">Primary Intelligence Model</p>
                      <select className="w-full text-[11px] font-bold border-b border-[#141414] py-1 bg-transparent focus:outline-none" value={model} onChange={(e) => setModel(e.target.value as any)}>
                        <option value="gemini-3-flash-preview">Gemini 3 Flash</option>
                        <option value="gpt-4o">GPT-4o Premium</option>
                        <option value="claude-3.5-sonnet">Claude 3.5 Sonnet</option>
                        <option value="grok">Grok Sentinel</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <p className="label-micro">Output Language</p>
                      <button className="w-full text-left text-[11px] font-bold border-b border-[#141414] py-1 hover:text-[#FF7F50]" onClick={() => setLanguage(l => l === 'English' ? 'Traditional Chinese' : 'English')}>
                        {language}
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="panel-header">Visualization Effects</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {[ 'Holographic Scan', 'Neural Pulse', 'Matrix Rain', 'Typing Ghost', 'Data Bloom', 'Blueprint Fade' ].map(effect => (
                      <button
                        key={effect}
                        onClick={() => setWowEffect(effect)}
                        className={cn(
                          "text-[9px] font-bold py-2 border border-[#141414]/10 transition-all",
                          wowEffect === effect ? "bg-[#141414] text-white" : "hover:border-[#141414]"
                        )}
                      >
                        {effect.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="panel-header">Global System Prompt</h3>
                  <textarea 
                    className="w-full bg-[#141414]/5 border-none p-3 text-[10px] font-mono h-24 focus:ring-1 focus:ring-[#FF7F50] focus:outline-none"
                    value={globalPrompt}
                    onChange={(e) => setGlobalPrompt(e.target.value)}
                  />
                </div>
              </div>
           </aside>

           {/* Content Display Area */}
           <div className="flex-1 bg-white p-10 overflow-y-auto relative card-gloss m-4 rounded-3xl border-[#141414]/5">
              <AnimatePresence mode="wait">
                 {activeTab === 'Device Ingestion' && (
                    <motion.div 
                      key="ingestion"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="max-w-4xl mx-auto space-y-10"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h2 className="font-serif italic font-black text-4xl tracking-tighter">Device Ingestion</h2>
                          <p className="label-micro mt-2">Feed the sentinel with 510(k) specifications & regulatory manifests.</p>
                        </div>
                        <div className="flex gap-3">
                           {pdfPages.length > 0 && (
                             <button onClick={handleDownloadTrimmedPdf} className="flex items-center gap-2 bg-[#FF7F50] text-white px-5 py-2 text-xs font-bold hover:scale-105 active:scale-95 transition-all shadow-lg shadow-[#FF7F50]/20">
                               <Download className="w-3.5 h-3.5"/> Python Trim (v1.0)
                             </button>
                           )}
                           <label className="flex items-center gap-2 bg-[#141414] text-white px-5 py-2 text-xs font-bold cursor-pointer hover:bg-black transition-colors">
                              <Upload className="w-3.5 h-3.5"/> Ingest PDF
                              <input type="file" className="hidden" accept=".pdf" onChange={handleFileUpload}/>
                           </label>
                        </div>
                      </div>

                      {pdfPages.length > 0 && (
                        <div className="border border-[#141414]/10 p-6 bg-gray-50/30 rounded-2xl">
                          <div className="flex items-center justify-between mb-6">
                            <h3 className="panel-header m-0 text-xl">Selective Page Segmentation</h3>
                            <div className="flex items-center gap-4">
                              <div className="flex items-center border border-[#141414]/10 rounded-lg overflow-hidden bg-white">
                                <input 
                                  type="text"
                                  placeholder="Range (e.g. 1-5, 8)"
                                  className="text-[10px] px-3 py-1.5 focus:outline-none w-32 font-mono"
                                  value={pageRangeInput}
                                  onChange={(e) => setPageRangeInput(e.target.value)}
                                  onKeyDown={(e) => e.key === 'Enter' && applyPageRange()}
                                />
                                <button 
                                  onClick={applyPageRange}
                                  className="px-3 py-1.5 bg-[#141414] text-white text-[10px] font-bold hover:bg-[#FF7F50] transition-colors"
                                >
                                  Apply
                                </button>
                              </div>
                              <button 
                                onClick={handleClearSelection}
                                className="text-[10px] font-bold underline opacity-50 hover:opacity-100 transition-opacity"
                              >
                                Clear All
                              </button>
                            </div>
                          </div>
                          <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
                            {pdfPages.map(p => (
                              <button
                                key={p}
                                onClick={() => togglePage(p)}
                                className={cn(
                                  "aspect-[3/4] border-2 flex flex-col items-center justify-center transition-all relative overflow-hidden",
                                  selectedPages.includes(p) ? "border-[#FF7F50] bg-white ring-2 ring-[#FF7F50]" : "border-transparent grayscale opacity-30 bg-white"
                                )}
                              >
                                <span className={cn("text-[9px] font-bold", selectedPages.includes(p) ? "text-[#FF7F50]" : "")}>PAGE</span>
                                <span className="text-xl font-black">{p}</span>
                                {selectedPages.includes(p) && <CheckCircle className="absolute top-1 right-1 w-2.5 h-2.5 text-[#FF7F50]"/>}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="relative group">
                         <div className="absolute -inset-1 bg-gradient-to-r from-[#FF7F50] to-[#141414] rounded-2xl blur opacity-10 group-hover:opacity-20 transition duration-1000"></div>
                         <textarea 
                            className="relative w-full h-[400px] bg-white border border-[#141414]/10 rounded-2xl p-8 font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-[#FF7F50] shadow-sm leading-relaxed"
                            placeholder="Paste text context or observe parsed data here..."
                            value={inputContent}
                            onChange={(e) => setInputContent(e.target.value)}
                         />
                      </div>

                      <div className="flex justify-end">
                         <button 
                           onClick={handleTransform}
                           disabled={isExecuting || !inputContent}
                           className="bg-[#141414] text-white px-10 py-4 rounded-full text-xs font-black tracking-widest uppercase hover:bg-[#FF7F50] transition-colors disabled:opacity-50 flex items-center gap-4"
                         >
                            {isExecuting ? 'Neural Synthesis Engine Online...' : 'Initiate Analysis'}
                            <ChevronRight className="w-4 h-4"/>
                         </button>
                      </div>
                    </motion.div>
                 )}

                 {activeTab === 'FDA Intelligence' && (
                    <motion.div 
                      key="intelligence"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="max-w-4xl mx-auto"
                    >
                      <div className="flex items-center justify-between mb-10">
                        <h2 className="font-serif italic font-black text-4xl tracking-tighter">Regulatory Summary</h2>
                        <div className="flex gap-2">
                           <button onClick={() => handleDownload(summaryResult, 'summary.md')} className="p-2 border border-[#141414]/10 hover:bg-[#141414] hover:text-white transition-all"><Download className="w-4 h-4"/></button>
                        </div>
                      </div>
                      
                      <div className="markdown-body">
                         {summaryResult ? (
                           <ReactMarkdown>{summaryResult}</ReactMarkdown>
                         ) : (
                           <div className="h-[500px] flex flex-col items-center justify-center border-2 border-dashed border-[#141414]/10 rounded-3xl opacity-20">
                             <Zap className="w-12 h-12 mb-4"/>
                             <p className="font-serif italic text-lg">Synth pending ingestion...</p>
                           </div>
                         )}
                      </div>
                    </motion.div>
                 )}

                 {activeTab === 'Skill Workspace' && (
                    <motion.div key="skill" className="grid grid-cols-2 gap-8 h-full overflow-hidden">
                       <div className="flex flex-col gap-6 overflow-hidden">
                          <div className="flex-1 flex flex-col overflow-hidden">
                             <div className="flex items-center justify-between mb-2">
                                <h3 className="panel-header m-0">Agents Pipeline</h3>
                                <button onClick={handleStandardizeYaml} className="text-[10px] font-bold underline">Standardize</button>
                             </div>
                             <textarea value={agentsYaml} onChange={(e) => setAgentsYaml(e.target.value)} className="flex-1 bg-gray-50 p-4 font-mono text-[9px] border border-[#141414]/10 focus:outline-none"/>
                          </div>
                          <div className="flex-1 flex flex-col overflow-hidden">
                             <div className="flex items-center justify-between mb-2">
                                <h3 className="panel-header m-0">Skill Definitions</h3>
                                <button onClick={handleEnhanceSkill} className="text-[10px] font-bold underline text-[#FF7F50]">Enhance (3 WOW)</button>
                             </div>
                             <textarea value={skillMd} onChange={(e) => setSkillMd(e.target.value)} className="flex-1 bg-gray-50 p-4 font-mono text-[9px] border border-[#141414]/10 focus:outline-none"/>
                          </div>
                       </div>
                       <div className="flex flex-col gap-6 overflow-hidden">
                          <div className="flex-1 flex flex-col overflow-hidden">
                             <div className="flex items-center justify-between mb-2">
                                <h3 className="panel-header m-0">AI Note Keeper</h3>
                                <div className="flex items-center gap-4">
                                   <label className="flex items-center gap-1 text-[10px] font-bold cursor-pointer">
                                      <input type="checkbox" checked={useSkillLogic} onChange={(e) => setUseSkillLogic(e.target.checked)}/>
                                      Use Skill
                                   </label>
                                   <button onClick={handleExecute} className="bg-[#141414] text-white px-3 py-1 text-[9px] font-bold">EXEC_RUN</button>
                                </div>
                             </div>
                             <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="flex-1 border bg-white p-4 font-mono text-[10px] focus:outline-none" placeholder="Enter sentinel notes..."/>
                          </div>
                          <div className="flex-1 border border-[#141414]/10 bg-gray-50/50 p-6 overflow-y-auto">
                             <h3 className="panel-header mb-4">Pipeline Execution log</h3>
                             <div className="markdown-body">
                                <ReactMarkdown>{executionResult || "*Standing by for execution...*"}</ReactMarkdown>
                             </div>
                          </div>
                       </div>
                    </motion.div>
                 )}

                 {activeTab === 'Live Dashboard' && (
                    <motion.div key="dash" className="grid grid-cols-3 gap-8">
                       <div className="col-span-2 space-y-8">
                          <div className="border border-[#141414] p-8 min-h-[400px] flex flex-col">
                             <h3 className="panel-header">Sentinel Intelligence Grid</h3>
                             <div className="flex-1 grid grid-cols-5 gap-1 opacity-20">
                                {Array.from({ length: 400 }).map((_, i) => (
                                  <div key={i} className="aspect-square border border-[#141414]/20 hover:bg-[#FF7F50]"></div>
                                ))}
                             </div>
                          </div>
                       </div>
                       <div className="space-y-6">
                          <div className="border border-[#141414] p-6 text-center">
                             <h3 className="label-micro">Compliance Threshold</h3>
                             <p className="text-6xl font-serif italic font-black mt-4">84.2%</p>
                             <div className="h-1 bg-gray-100 mt-6 relative overflow-hidden">
                                <motion.div initial={{ width: 0 }} animate={{ width: '84.2%' }} className="absolute inset-0 bg-[#FF7F50]"/>
                             </div>
                          </div>
                          <div className="border border-[#141414] p-6">
                             <h3 className="label-micro mb-4">Neural Health</h3>
                             <div className="space-y-3">
                                {[
                                  { n: 'Intelligence Accuracy', v: '99.9%' },
                                  { n: 'Temporal Latency', v: '42ms' },
                                  { n: 'Risk Probability', v: '1.2%' }
                                ].map(s => (
                                  <div key={s.n} className="flex justify-between items-center text-[11px] font-bold">
                                    <span className="opacity-40">{s.n}</span>
                                    <span>{s.v}</span>
                                  </div>
                                ))}
                             </div>
                          </div>
                       </div>
                    </motion.div>
                 )}
              </AnimatePresence>
           </div>
        </div>
      </main>

      {/* Real-time Telemetry Bar */}
      <footer className="h-14 border-t border-[#141414] bg-white flex items-center px-8 justify-between shrink-0">
        <div className="flex items-center gap-10">
           <div className="flex items-center gap-4">
              <span className="label-micro">Log Stream</span>
              <div className="flex gap-3">
                 {logs.map((l, i) => (
                   <span key={i} className="text-[10px] font-mono opacity-40 truncate max-w-[200px]">{l}</span>
                 ))}
              </div>
           </div>
        </div>
        <div className="flex items-center gap-6">
           <div className="flex items-center gap-2">
              <span className="label-micro">Compliance Vector</span>
              <div className="flex gap-1">
                 {[...Array(5)].map((_, i) => (
                   <div key={i} className={cn("w-2 h-4 border border-[#141414]", i < 4 ? "bg-[#FF7F50]" : "")}></div>
                 ))}
              </div>
           </div>
           <div className="text-[11px] font-black tracking-tighter">SM_SENTINEL_ACTV</div>
        </div>
      </footer>
    </div>
  );
}
