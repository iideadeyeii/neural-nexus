import { useMemo } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Zap } from "lucide-react";
import Dashboard from "@/pages/Dashboard";
import Upload from "@/pages/Upload";
import Assets from "@/pages/Assets";
import Labeling from "@/pages/Labeling";
import Datasets from "@/pages/Datasets";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/upload" component={Upload} />
      <Route path="/assets" component={Assets} />
      <Route path="/labeling" component={Labeling} />
      <Route path="/datasets" component={Datasets} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const style = {
    "--sidebar-width": "280px",
    "--sidebar-width-icon": "60px",
  } as React.CSSProperties;

  // Memoize particle positions to prevent re-render flicker
  const particles = useMemo(() => 
    [...Array(20)].map((_, i) => ({
      key: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 8 + Math.random() * 4,
    }))
  , []);

  // Memoize data stream positions
  const dataStreams = useMemo(() =>
    [...Array(8)].map((_, i) => ({
      key: i,
      left: 10 + i * 12,
      delay: i * 0.4,
      duration: 3 + Math.random() * 2,
    }))
  , []);

  // Memoize quantum particles - wave motion
  const quantumParticles = useMemo(() =>
    [...Array(10)].map((_, i) => ({
      key: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 8,
      duration: 8 + Math.random() * 4,
    }))
  , []);

  // Memoize interference rings
  const interferenceRings = useMemo(() =>
    [...Array(3)].map((_, i) => ({
      key: i,
      left: 20 + i * 30,
      top: 20 + i * 25,
      delay: i * 1.5,
    }))
  , []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={style}>
          <div className="flex h-screen w-full relative boot-sequence">
            {/* Floating particles background effect */}
            {particles.map((p) => (
              <div
                key={p.key}
                className="particle"
                style={{
                  left: `${p.left}%`,
                  top: `${p.top}%`,
                  animationDelay: `${p.delay}s`,
                  animationDuration: `${p.duration}s`,
                }}
              />
            ))}
            
            {/* Data streams - Matrix effect */}
            {dataStreams.map((s) => (
              <div
                key={s.key}
                className="data-stream"
                style={{
                  left: `${s.left}%`,
                  animationDelay: `${s.delay}s`,
                  animationDuration: `${s.duration}s`,
                }}
              />
            ))}

            {/* Quantum wave particles */}
            {quantumParticles.map((q) => (
              <div
                key={q.key}
                className="quantum-particle"
                style={{
                  left: `${q.left}%`,
                  top: `${q.top}%`,
                  animationDelay: `${q.delay}s`,
                  animationDuration: `${q.duration}s`,
                }}
              />
            ))}

            {/* Quantum interference patterns */}
            {interferenceRings.map((r) => (
              <div
                key={r.key}
                className="interference-ring"
                style={{
                  left: `${r.left}%`,
                  top: `${r.top}%`,
                  animationDelay: `${r.delay}s`,
                }}
              />
            ))}

            {/* Entangled particle pair - orbiting center */}
            <div 
              className="fixed left-1/2 top-1/2 w-0 h-0 pointer-events-none z-1"
              style={{ transform: 'translate(-50%, -50%)' }}
            >
              <div className="entangled-particle" />
              <div className="entangled-particle" />
            </div>

            <AppSidebar />
            <div className="flex flex-col flex-1 overflow-hidden relative z-10">
              <header className="relative flex items-center justify-between h-14 px-6 border-b border-border bg-background/80 backdrop-blur-md">
                {/* Corner brackets for sci-fi framing */}
                <div className="absolute inset-0 corner-brackets pointer-events-none" />
                
                <div className="flex items-center gap-4">
                  <SidebarTrigger data-testid="button-sidebar-toggle" />
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-primary/20 border border-primary/40 flex items-center justify-center animate-pulse-glow">
                      <Zap className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <h1 className="text-sm font-serif font-bold tracking-widest uppercase neon-text">
                        NEURAL DATASET
                      </h1>
                      <p className="text-xs text-muted-foreground font-mono">
                        v2.0 // QUANTUM CORE
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  {/* System status indicator */}
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse-glow" />
                    <span className="text-green-400">ONLINE</span>
                  </div>
                  <ThemeToggle />
                </div>
              </header>
              
              <main className="flex-1 overflow-y-auto hex-pattern">
                <div className="container mx-auto p-6 max-w-7xl">
                  <Router />
                </div>
              </main>
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
