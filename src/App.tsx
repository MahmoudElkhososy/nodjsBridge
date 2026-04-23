import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Terminal, 
  Files, 
  Binary, 
  Globe, 
  Cpu, 
  CheckCircle2, 
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Code2,
  BookOpen
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'code' | 'docs'>('overview');

  const files = [
    { name: 'SnbcNodeProxy.csproj', type: 'xml' },
    { name: 'SnbcNodeProxyDS.cs', type: 'csharp' },
    { name: 'README.md', type: 'markdown' }
  ];

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans selection:bg-blue-500/30">
      {/* Header */}
      <header className="border-b border-white/5 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
              <Binary className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-xl tracking-tight">SNBC Node Proxy</h1>
              <p className="text-xs text-slate-400 font-medium">Virtual TWAIN Data Source</p>
            </div>
          </div>
          <nav className="flex items-center gap-1 bg-slate-800/40 p-1 rounded-lg border border-white/5">
            {[
              { id: 'overview', label: 'Overview', icon: Globe },
              { id: 'code', label: 'Source', icon: Code2 },
              { id: 'docs', label: 'Docs', icon: BookOpen },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  activeTab === tab.id 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              {/* Hero */}
              <div className="space-y-4">
                <h2 className="text-4xl font-extrabold tracking-tight text-white">
                  The Bridge Between TWAIN <br />
                  <span className="text-blue-500">and Modern APIs</span>
                </h2>
                <p className="text-lg text-slate-400 max-w-2xl leading-relaxed">
                  A high-performance C# .NET proxy driver that enables legacy TWAIN applications 
                  to interact with modern Node.js web services as if they were physical scanning hardware.
                </p>
              </div>

              {/* Architecture Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card 
                  icon={Terminal} 
                  title="Host App Request" 
                  desc="PaperScan or any TWAIN-compliant host initiates a scan command."
                  step="01"
                />
                <div className="flex items-center justify-center p-4">
                  <ChevronRight className="text-blue-500/50 w-8 h-8 hidden md:block" />
                </div>
                <Card 
                  icon={Cpu} 
                  title="C# Proxy Intercept" 
                  desc="The Virtual DS halts the host, executes OnEnableDS, and calls the local Node.js API."
                  step="02"
                  highlight
                />
                <div className="flex items-center justify-center p-4">
                  <ChevronRight className="text-blue-500/50 w-8 h-8 hidden md:block" />
                </div>
                <Card 
                  icon={Files} 
                  title="DIB Handoff" 
                  desc="Base64 response is converted to a System Bitmap and passed back to TWAIN."
                  step="03"
                />
              </div>

              {/* Tech Specs */}
              <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-8 space-y-6">
                <h3 className="text-xl font-bold flex items-center gap-2 text-white">
                  <AlertCircle className="text-blue-500 w-5 h-5" />
                  Technical Requirements
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  <Spec label="Framework" value=".NET Framework 4.7.2" />
                  <Spec label="Library" value="Saraff.Twain.NET" />
                  <Spec label="Architecture" value="x86 (32-bit)" />
                  <Spec label="Communication" value="HTTP REST (POST)" />
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'code' && (
            <motion.div
              key="code"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-[600px]"
            >
              <div className="lg:col-span-1 space-y-2">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 px-2 pb-2">Project Files</h3>
                {files.map((file) => (
                  <div key={file.name} className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-slate-900/50 border border-white/5 hover:bg-slate-800 transition-colors cursor-pointer">
                    <Files className="w-4 h-4 text-blue-400" />
                    <span className="text-sm font-medium">{file.name}</span>
                  </div>
                ))}
              </div>
              <div className="lg:col-span-3 bg-slate-950 rounded-2xl border border-white/5 overflow-hidden flex flex-col shadow-2xl">
                <div className="bg-slate-900 px-4 py-3 border-b border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5 backdrop-blur-sm mr-2">
                      <div className="w-3 h-3 rounded-full bg-red-500/50" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                      <div className="w-3 h-3 rounded-full bg-green-500/50" />
                    </div>
                    <span className="text-xs font-mono text-slate-400">SnbcNodeProxyDS.cs</span>
                  </div>
                  <button className="text-[10px] uppercase font-bold tracking-widest text-slate-500 hover:text-white transition-colors">Copy code</button>
                </div>
                <div className="flex-1 p-6 font-mono text-sm overflow-auto text-slate-300 leading-relaxed scrollbar-thin scrollbar-thumb-white/10">
                  <pre>{`using System;
using Saraff.Twain.DS;

namespace Snbc.Twain.Proxy
{
    public class SnbcNodeProxyDS : TwainDataSource
    {
        // Intercepting scan commands...
        protected override void OnEnableDS(EnableDSEventArgs e)
        {
            // Fetching from localhost:8080/api/scan
            var image = FetchImageSync();
            
            // Converting to Native DIB handle
            var hDib = ConvertToDib(image);
            
            // Triggering TWAIN transfer
            this.TransferNext(hDib);
        }
    }
}`}</pre>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'docs' && (
            <motion.div
              key="docs"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white/5 rounded-3xl p-12 border border-white/10 flex flex-col items-center text-center space-y-6"
            >
              <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-blue-500" />
              </div>
              <div className="space-y-4 max-w-xl">
                <h3 className="text-2xl font-bold text-white">Project Documentation Ready</h3>
                <p className="text-slate-400">
                  All source files and deployment instructions have been generated in the 
                  <code className="text-blue-400 font-mono text-sm px-2">/driver</code> directory. 
                  Reference the README.md for registration steps on a Windows production machine.
                </p>
              </div>
              <div className="pt-6">
                <button 
                  onClick={() => setActiveTab('overview')}
                  className="px-8 py-3 bg-blue-600 rounded-xl font-bold hover:bg-blue-500 transition-all shadow-xl shadow-blue-600/20"
                >
                  Return to Overview
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-white/5 mt-auto bg-slate-900/50 py-12">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8 text-sm text-slate-500">
          <div className="flex items-center gap-6">
            <span>© 2024 SNBC Technology</span>
            <a href="#" className="hover:text-blue-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-blue-400 transition-colors">Terms of Service</a>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              System Status: Active
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Card({ icon: Icon, title, desc, step, highlight = false }: any) {
  return (
    <div className={`relative p-8 rounded-2xl border transition-all hover:translate-y--1 group ${
      highlight 
        ? 'bg-blue-600 border-blue-500 text-white shadow-2xl shadow-blue-600/20' 
        : 'bg-slate-900/50 border-white/5 text-slate-200'
    }`}>
      <span className={`absolute top-6 right-8 font-black text-4xl opacity-10 ${highlight ? 'text-white' : 'text-slate-200'}`}>
        {step}
      </span>
      <Icon className={`w-10 h-10 mb-6 ${highlight ? 'text-white' : 'text-blue-500'} group-hover:scale-110 transition-transform`} />
      <h3 className="text-lg font-bold mb-3">{title}</h3>
      <p className={`text-sm leading-relaxed ${highlight ? 'text-blue-50' : 'text-slate-400'}`}>{desc}</p>
    </div>
  );
}

function Spec({ label, value }: { label: string, value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500">{label}</p>
      <p className="text-sm font-semibold text-white">{value}</p>
    </div>
  );
}
