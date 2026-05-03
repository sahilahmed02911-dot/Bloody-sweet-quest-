/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User as UserIcon, Sword, BookOpen, Target, 
  MessageSquare, Globe, Cpu, Lightbulb,
  Gamepad2, ChevronRight, Terminal, Sparkles, Send, Loader2, RotateCcw,
  History, Bookmark, LogIn, LogOut, Trash2, CheckCircle2, Clock,
  Maximize2, Minimize2, PanelLeftClose, PanelLeftOpen, Expand, Shrink
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { GENERATORS } from './constants';
import { generateGamingContent } from './services/geminiService';
import { auth, login, logout, saveGeneration, getGenerations, deleteGeneration, SavedGeneration } from './services/firebaseService';

const ICON_MAP: Record<string, any> = {
  User: UserIcon, Sword, BookOpen, Target, 
  MessageSquare, Globe, Cpu, Lightbulb
};

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [inputs, setInputs] = useState<string[]>([]);
  const [output, setOutput] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Firebase State
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [history, setHistory] = useState<SavedGeneration[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // Layout State
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [isFocused, setIsFocused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const selectedGenerator = GENERATORS.find(g => g.id === selectedId);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        fetchHistory(u.uid);
      } else {
        setHistory([]);
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchHistory = async (uid: string) => {
    try {
      const data = await getGenerations(uid);
      if (data) setHistory(data);
    } catch (err) {
      console.error("History fetch error:", err);
    }
  };

  useEffect(() => {
    if (selectedGenerator) {
      // Avoid resetting if we just loaded from history
      if (output === '') {
        setInputs(new Array(selectedGenerator.inputLabels.length).fill(''));
      }
      setError(null);
      setSaveSuccess(false);
    }
  }, [selectedId]);

  const handleGenerate = async () => {
    if (!selectedGenerator) return;
    
    if (inputs.some(val => !val.trim())) {
      setError("Please fill in all fields to guide the AI.");
      return;
    }

    setIsGenerating(true);
    setOutput('');
    setError(null);
    setSaveSuccess(false);

    let fullPrompt = selectedGenerator.promptTemplate;
    inputs.forEach((val, idx) => {
      fullPrompt = fullPrompt.replace(`{${idx + 1}}`, val);
    });

    try {
      const stream = generateGamingContent(fullPrompt);
      for await (const chunk of stream) {
        setOutput(prev => prev + chunk);
      }
    } catch (err) {
      setError("Failed to reach the AI historian. Check your connection or API key.");
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!user || !selectedGenerator || !output) return;

    setIsSaving(true);
    try {
      await saveGeneration({
        userId: user.uid,
        generatorId: selectedGenerator.id,
        inputs: inputs,
        output: output,
        title: inputs[0].substring(0, 40) || 'Untitled Creation'
      });
      setSaveSuccess(true);
      fetchHistory(user.uid);
    } catch (err) {
      setError("Vault storage failed. Are you logged in?");
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteHistory = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteGeneration(id);
      if (user) fetchHistory(user.uid);
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const loadFromHistory = (item: SavedGeneration) => {
    setSelectedId(item.generatorId);
    setInputs(item.inputs);
    setOutput(item.output);
    setShowHistory(false);
    setSaveSuccess(true); // Already saved
  };

  const resetInputs = () => {
    if (selectedGenerator) {
      setInputs(new Array(selectedGenerator.inputLabels.length).fill(''));
      setOutput('');
      setError(null);
      setSaveSuccess(false);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  return (
    <div className="flex h-screen bg-gaming-bg font-sans overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarVisible && !isFocused && (
          <motion.aside 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="border-r border-gaming-border flex flex-col bg-gaming-surface/50 overflow-hidden shrink-0"
          >
        <div className="p-6 border-b border-gaming-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gaming-accent/10 rounded-lg">
              <Gamepad2 className="w-6 h-6 text-gaming-accent" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight">GameCraft AI</h1>
              <p className="text-[10px] uppercase tracking-widest text-gaming-text-muted font-mono">Creative Engine</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col">
          <nav className="p-4 space-y-1">
            <div className="flex items-center justify-between px-3 pb-2">
              <p className="text-[10px] font-mono uppercase tracking-widest text-gaming-text-muted">Tools</p>
              <button 
                onClick={() => setShowHistory(false)}
                className={`text-[10px] uppercase tracking-widest font-mono ${!showHistory ? 'text-gaming-accent' : 'text-gray-500'}`}
              >
                Nexus
              </button>
              <button 
                onClick={() => setShowHistory(true)}
                className={`text-[10px] uppercase tracking-widest font-mono flex items-center gap-1 ${showHistory ? 'text-gaming-accent' : 'text-gray-500'}`}
              >
                <History className="w-2.5 h-2.5" />
                Vault
              </button>
            </div>
            
            <div className="overflow-y-auto max-h-[calc(100vh-280px)] custom-scrollbar space-y-1">
              {!showHistory ? (
                GENERATORS.map((gen) => {
                  const Icon = ICON_MAP[gen.icon] || Sparkles;
                  return (
                    <button
                      key={gen.id}
                      onClick={() => {
                        setSelectedId(gen.id);
                        if (selectedId !== gen.id) {
                          setInputs(new Array(gen.inputLabels.length).fill(''));
                          setOutput('');
                        }
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm group ${
                        selectedId === gen.id && !showHistory
                          ? 'bg-gaming-accent text-white glow-shadow' 
                          : 'text-gray-400 hover:bg-gaming-surface hover:text-white'
                      }`}
                    >
                      <Icon className={`w-4 h-4 transition-transform ${selectedId === gen.id && !showHistory ? 'scale-110' : 'group-hover:scale-110'}`} />
                      <span className="flex-1 text-left font-medium">{gen.name}</span>
                      {selectedId === gen.id && !showHistory && <ChevronRight className="w-4 h-4 opacity-50" />}
                    </button>
                  );
                })
              ) : (
                <div className="space-y-2">
                  {history.length === 0 ? (
                    <div className="py-8 px-4 text-center opacity-30 select-none">
                      <Terminal className="w-8 h-8 mx-auto mb-2" />
                      <p className="text-[10px] uppercase tracking-widest leading-relaxed">No data retrieved from vault.</p>
                    </div>
                  ) : (
                    history.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => loadFromHistory(item)}
                        className="group relative p-3 bg-gaming-surface/30 border border-gaming-border rounded-lg hover:border-gaming-accent/50 cursor-pointer transition-all"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-mono text-gaming-accent uppercase tracking-tighter truncate max-w-[150px]">
                            {GENERATORS.find(g => g.id === item.generatorId)?.name}
                          </span>
                          <button 
                            onClick={(e) => item.id && handleDeleteHistory(item.id, e)}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-all"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                        <h4 className="text-xs font-bold text-gray-200 line-clamp-1">{item.title}</h4>
                        <div className="flex items-center gap-1 mt-2 text-[9px] text-gaming-text-muted">
                           <Clock className="w-2.5 h-2.5" />
                           <span>{item.createdAt?.toDate?.() ? new Date(item.createdAt.toDate()).toLocaleDateString() : 'Saving...'}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* User Profile */}
        <div className="p-4 border-t border-gaming-border">
          {user ? (
            <div className="flex items-center gap-3 p-3 bg-gaming-surface rounded-xl border border-gaming-border">
              <img src={user.photoURL || ''} className="w-8 h-8 rounded-lg border border-gaming-border" referrerPolicy="no-referrer" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold truncate">{user.displayName}</p>
                <p className="text-[9px] text-gaming-text-muted font-mono truncate">{user.email}</p>
              </div>
              <button 
                onClick={logout}
                className="p-1.5 hover:bg-red-500/10 hover:text-red-400 rounded-md transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button 
              onClick={login}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gaming-surface border border-gaming-border hover:bg-gaming-accent/10 hover:border-gaming-accent/50 transition-all rounded-xl text-sm font-bold"
            >
              <LogIn className="w-4 h-4 text-gaming-accent" />
              Sign in with Google
            </button>
          )}
          
          <div className="mt-4 p-4 bg-gaming-surface/50 rounded-xl border border-gaming-border/50">
            <h3 className="text-[9px] font-mono text-gaming-text-muted mb-2 uppercase tracking-wider">Interface Status</h3>
            <div className="flex items-center gap-2 text-[10px] text-gaming-text-muted">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span>Vault Synchronized</span>
            </div>
          </div>
        </div>
      </motion.aside>
    )}
  </AnimatePresence>

  {/* Main Content */}
  <main className="flex-1 flex flex-col relative overflow-hidden">
    {/* Global Header/Toolbar */}
    <div className="absolute top-4 left-4 z-50 flex gap-2">
      <button 
        onClick={() => setSidebarVisible(!sidebarVisible)}
        className="p-2 bg-gaming-surface border border-gaming-border rounded-lg text-gaming-text-muted hover:text-gaming-accent transition-colors shadow-lg"
        title={sidebarVisible ? "Hide Sidebar" : "Show Sidebar"}
      >
        {sidebarVisible ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
      </button>
    </div>
        <AnimatePresence mode="wait">
          {!selectedId ? (
            <motion.div 
              key="welcome"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="flex-1 flex flex-col items-center justify-center p-12 text-center"
            >
              <div className="p-4 bg-gaming-accent/5 rounded-full mb-8 relative">
                <Terminal className="w-16 h-16 text-gaming-accent/20" />
                <Sparkles className="w-8 h-8 text-gaming-accent absolute -top-1 -right-1 animate-pulse" />
              </div>
              <h2 className="text-4xl font-bold mb-4 tracking-tight">Initiate Generation Sequence</h2>
              <p className="text-gaming-text-muted max-w-md mx-auto leading-relaxed">
                Choose a specialized tool from the nexus panel to begin crafting your gaming assets.
                Powered by advanced prompt engineering protocols.
              </p>
              
              <div className="grid grid-cols-2 gap-4 mt-12 w-full max-w-2xl">
                {GENERATORS.slice(0, 4).map(g => (
                  <div 
                    key={g.id}
                    onClick={() => setSelectedId(g.id)}
                    className="p-4 bg-gaming-surface/30 border border-gaming-border rounded-xl text-left hover:border-gaming-accent/50 cursor-pointer transition-colors group"
                  >
                    <h4 className="text-sm font-bold group-hover:text-gaming-accent transition-colors mb-1">{g.name}</h4>
                    <p className="text-[11px] text-gaming-text-muted line-clamp-1">{g.description}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key={selectedId}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col h-full"
            >
              {/* Header */}
              <header className="p-6 pt-16 border-b border-gaming-border flex items-center justify-between bg-gaming-surface/30">
                <div className="flex items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-mono text-gaming-accent px-1.5 py-0.5 border border-gaming-accent/30 bg-gaming-accent/5 rounded uppercase">Module: {selectedId}</span>
                    </div>
                    <h2 className="text-2xl font-bold">{selectedGenerator?.name}</h2>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={toggleFullscreen}
                    className="p-2 bg-gaming-surface border border-gaming-border rounded-lg text-gaming-text-muted hover:text-white transition-colors flex items-center gap-2 text-xs"
                    title="Toggle Fullscreen"
                  >
                    {isFullscreen ? <Shrink className="w-3.5 h-3.5" /> : <Expand className="w-3.5 h-3.5" />}
                    <span>{isFullscreen ? 'Exit Full' : 'Full Screen'}</span>
                  </button>
                  <button 
                    onClick={resetInputs}
                    className="flex items-center gap-2 text-xs text-gaming-text-muted hover:text-white transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                </div>
              </header>

              {/* Workspace */}
              <div className="flex-1 overflow-hidden flex divide-x divide-gaming-border h-full">
                {/* Inputs Zone */}
                <AnimatePresence>
                  {!isFocused && (
                    <motion.div 
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: 384, opacity: 1 }}
                      exit={{ width: 0, opacity: 0 }}
                      className="flex flex-col bg-gaming-surface/20 shrink-0 overflow-hidden"
                    >
                  <div className="p-6 flex-1 overflow-y-auto space-y-6 custom-scrollbar">
                    <div className="space-y-1">
                      <p className="text-[10px] font-mono text-gaming-text-muted uppercase tracking-widest">Configuration</p>
                      <h3 className="text-sm font-medium">Define parameters for {selectedGenerator?.name}</h3>
                    </div>

                    <div className="space-y-5">
                      {selectedGenerator?.inputLabels.map((label, idx) => (
                        <div key={idx} className="space-y-2">
                          <label className="block text-xs font-medium text-gray-400">{label}</label>
                          <textarea
                            value={inputs[idx] || ''}
                            onChange={(e) => {
                              const newInputs = [...inputs];
                              newInputs[idx] = e.target.value;
                              setInputs(newInputs);
                            }}
                            rows={3}
                            placeholder="Type details here..."
                            className="w-full bg-gaming-surface border border-gaming-border rounded-lg p-3 text-sm focus:border-gaming-accent focus:ring-1 focus:ring-gaming-accent outline-none transition-all resize-none shadow-inner"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="p-4 bg-gaming-accent/5 border border-gaming-accent/10 rounded-xl">
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="w-3 h-3 text-gaming-accent" />
                        <span className="text-[10px] font-mono uppercase text-gaming-accent">Example Style</span>
                      </div>
                      <p className="text-[11px] text-gaming-text-muted italic leading-relaxed">
                        "{selectedGenerator?.examplePrompt}"
                      </p>
                    </div>
                  </div>

                  <div className="p-6 border-t border-gaming-border bg-gaming-surface/50">
                    {error && (
                      <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-[11px] text-red-400 flex gap-2 items-start">
                        <div className="w-1 h-1 rounded-full bg-red-400 mt-1.5 shrink-0" />
                        {error}
                      </div>
                    )}
                    <button
                      onClick={handleGenerate}
                      disabled={isGenerating}
                      className="w-full py-3 bg-gaming-accent hover:bg-blue-500 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 group relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Generating...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Generate Content</span>
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Output Zone */}
            <div className="flex-1 flex flex-col bg-gaming-bg overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gaming-accent/20 to-transparent" />
              
              <div className="absolute top-4 left-6 z-10 flex gap-2">
                <button 
                  onClick={() => setIsFocused(!isFocused)}
                  className="px-3 py-1.5 bg-gaming-surface border border-gaming-border rounded-md text-[10px] font-mono text-gaming-text-muted hover:text-white transition-colors flex items-center gap-2"
                >
                  {isFocused ? (
                    <>
                      <Minimize2 className="w-3 h-3" />
                      <span>EXIT_FOCUS</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3 h-3" />
                      <span>ENTER_FOCUS_MODE</span>
                    </>
                  )}
                </button>
              </div>

              {output && !isGenerating && (
                    <div className="absolute top-4 right-6 z-10 flex gap-2">
                      {user && (
                        <button 
                          onClick={handleSave}
                          disabled={isSaving || saveSuccess}
                          className={`flex items-center gap-2 px-3 py-1.5 border rounded-md text-[10px] font-mono transition-all ${
                            saveSuccess 
                              ? 'bg-green-500/10 border-green-500/30 text-green-400' 
                              : 'bg-gaming-surface border-gaming-border text-gaming-text-muted hover:text-white hover:border-gaming-accent/50'
                          }`}
                        >
                          {isSaving ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : saveSuccess ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <Bookmark className="w-3 h-3" />
                          )}
                          {saveSuccess ? 'SAVED_VAULT' : 'PERSIST_VAULT'}
                        </button>
                      )}
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(output);
                        }}
                        className="px-3 py-1.5 bg-gaming-surface border border-gaming-border rounded-md text-[10px] font-mono text-gaming-text-muted hover:text-white transition-colors"
                      >
                        COPY_OUTPUT
                      </button>
                    </div>
                  )}
                  
                  <div className="p-8 flex-1 overflow-y-auto custom-scrollbar">
                    {output || isGenerating ? (
                      <div className="max-w-3xl mx-auto markdown-body">
                        <ReactMarkdown>{output}</ReactMarkdown>
                        {isGenerating && (
                          <div className="flex gap-1 items-center mt-4 text-gaming-accent">
                            <span className="w-1.5 h-1.5 rounded-full bg-current animate-bounce [animation-delay:-0.3s]" />
                            <span className="w-1.5 h-1.5 rounded-full bg-current animate-bounce [animation-delay:-0.15s]" />
                            <span className="w-1.5 h-1.5 rounded-full bg-current animate-bounce" />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center opacity-30 select-none">
                        <div className="w-24 h-24 border border-dashed border-gray-500 rounded-2xl flex items-center justify-center mb-6">
                          <Terminal className="w-10 h-10" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Ready for Input</h3>
                        <p className="text-sm max-w-xs">Fill in the generation parameters on the left to synthesize new gaming content.</p>
                        {!user && (
                          <div className="mt-8 p-4 bg-gaming-accent/5 border border-gaming-accent/10 rounded-xl">
                            <p className="text-[10px] font-mono text-gaming-accent uppercase">History Disabled</p>
                            <p className="text-[11px] mt-1">Sign in to save generations to your personal vault.</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #2d3139;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #3b82f6;
        }
      `}</style>
    </div>
  );
}
