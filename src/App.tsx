/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Upload, 
  Leaf, 
  Droplets, 
  Sun, 
  Thermometer, 
  Sprout, 
  Info, 
  MessageSquare, 
  X, 
  Send,
  Loader2,
  ChevronRight,
  RefreshCcw,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Toaster, toast } from 'sonner';
import { identifyPlant, startChat, PlantInfo } from '@/lib/gemini';

interface Message {
  role: 'user' | 'model';
  text: string;
}

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [plantInfo, setPlantInfo] = useState<PlantInfo | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [chatInstance, setChatInstance] = useState<any>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        analyzeImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async (base64: string) => {
    setIsAnalyzing(true);
    setPlantInfo(null);
    setMessages([]);
    try {
      const base64Data = base64.split(',')[1];
      const info = await identifyPlant(base64Data);
      setPlantInfo(info);
      toast.success(`Identified: ${info.name}`);
      
      // Initialize chat with context
      const systemInstruction = `You are a professional botanist and gardening expert. 
      The user has identified a plant: ${info.name} (${info.scientificName}). 
      Description: ${info.description}. 
      Care: ${JSON.stringify(info.careInstructions)}. 
      Provide helpful, friendly gardening advice. Keep responses concise but informative.`;
      
      const chat = startChat(systemInstruction);
      setChatInstance(chat);
      
      setMessages([{
        role: 'model',
        text: `Hello! I've identified your plant as a **${info.name}**. It's a beautiful choice! How can I help you take care of it today?`
      }]);
    } catch (error) {
      console.error(error);
      toast.error("Failed to identify plant. Please try another photo.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim() || !chatInstance || isSending) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsSending(true);

    try {
      const result = await chatInstance.sendMessage(userMessage);
      setMessages(prev => [...prev, { role: 'model', text: result.text }]);
    } catch (error) {
      console.error(error);
      toast.error("Failed to send message.");
    } finally {
      setIsSending(false);
    }
  };

  const resetApp = () => {
    setImage(null);
    setPlantInfo(null);
    setMessages([]);
    setChatInstance(null);
    setIsChatting(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 relative overflow-hidden">
      <div className="atmosphere" />
      <Toaster position="top-center" />
      
      {/* Header - Minimal for Immersive UI */}
      <header className="relative z-50 w-full">
        <div className="container mx-auto px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={resetApp}>
            <div className="w-10 h-10 bg-primary/20 border border-primary/30 rounded-xl flex items-center justify-center text-primary transition-all group-hover:bg-primary group-hover:text-primary-foreground">
              <Leaf className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-widest uppercase text-foreground/90">Flora</h1>
          </div>
          <div className="flex items-center gap-4">
            {plantInfo && (
              <Button variant="ghost" size="sm" onClick={resetApp} className="text-foreground/60 hover:text-primary transition-colors gap-2 uppercase tracking-tighter text-[10px] font-bold">
                <RefreshCcw className="w-3 h-3" />
                New Scan
              </Button>
            )}
            <Badge variant="outline" className="border-primary/30 text-primary bg-primary/5 px-3 py-1 text-[10px] uppercase tracking-widest">
              AI Botanist
            </Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-8 py-4 h-[calc(100vh-80px)]">
        <AnimatePresence mode="wait">
          {!plantInfo && !isAnalyzing ? (
            <motion.div
              key="hero"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center justify-center h-full text-center space-y-12"
            >
              <div className="space-y-6 max-w-3xl">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] uppercase tracking-[0.2em] font-bold mb-4"
                >
                  <Sparkles className="w-3 h-3" />
                  Next-Gen Identification
                </motion.div>
                <h2 className="text-6xl sm:text-8xl font-light leading-[1.1] tracking-tight text-white">
                  Discover your <br />
                  <span className="text-primary italic font-serif">green world.</span>
                </h2>
                <p className="text-foreground/50 text-lg sm:text-xl max-w-xl mx-auto font-light leading-relaxed">
                  Advanced AI vision for the modern gardener. Instant identification and cinematic care guides.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-6 w-full max-w-lg">
                <Button 
                  size="lg" 
                  className="flex-1 h-20 text-sm uppercase tracking-widest gap-3 rounded-full bg-primary text-primary-foreground hover:scale-105 transition-all shadow-[0_0_30px_rgba(118,185,71,0.3)]"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera className="w-5 h-5" />
                  Take Photo
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  className="flex-1 h-20 text-sm uppercase tracking-widest gap-3 rounded-full border-white/10 bg-white/5 hover:bg-white/10 transition-all"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-5 h-5" />
                  Upload
                </Button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleImageUpload} 
                />
              </div>

              <div className="flex justify-center gap-12 pt-12 opacity-40">
                {[
                  { icon: Leaf, label: "Vision" },
                  { icon: Droplets, label: "Care" },
                  { icon: MessageSquare, label: "Expert" }
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <item.icon className="w-4 h-4" />
                    <span className="text-[10px] uppercase tracking-widest font-bold">{item.label}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : isAnalyzing ? (
            <motion.div
              key="analyzing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full space-y-8"
            >
              <div className="relative">
                <div className="w-48 h-48 rounded-full border border-primary/10 flex items-center justify-center">
                  <div className="w-40 h-40 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Leaf className="w-16 h-16 text-primary animate-pulse" />
                </div>
              </div>
              <div className="text-center space-y-3">
                <h3 className="text-3xl font-light tracking-tight text-white">Scanning Specimen...</h3>
                <p className="text-foreground/40 text-sm uppercase tracking-widest font-bold">Botany Engine v3.1 Active</p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-12 h-full pb-8"
            >
              {/* Left Column: Plant Preview */}
              <div className="flex flex-col h-full">
                <div className="relative flex-1 bg-popover rounded-[40px] border border-white/10 overflow-hidden shadow-[0_40px_80px_rgba(0,0,0,0.4)] flex flex-col group">
                  <div className="flex-1 relative overflow-hidden">
                    <img 
                      src={image!} 
                      alt="Identified plant" 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-8">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_10px_#76b947]" />
                        <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-primary">Identification Successful</span>
                      </div>
                      <h3 className="text-white text-2xl font-light tracking-tight">{plantInfo?.name}</h3>
                    </div>
                  </div>
                  <div className="p-6 bg-black/20 backdrop-blur-md flex gap-4">
                    <Button onClick={() => setIsChatting(true)} className="flex-1 btn-pill bg-primary text-primary-foreground hover:scale-105">
                      Save to Garden
                    </Button>
                    <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="btn-pill border-white/20 text-white hover:bg-white/10">
                      Retake
                    </Button>
                  </div>
                </div>
              </div>

              {/* Right Column: Care Details */}
              <div className="flex flex-col justify-center space-y-10">
                <div className="space-y-4">
                  <p className="font-serif italic text-primary text-xl tracking-wide">{plantInfo?.scientificName}</p>
                  <h1 className="text-7xl font-light leading-[1.1] tracking-tight text-white max-w-2xl">
                    {plantInfo?.name.split(' ').map((word, i) => (
                      <React.Fragment key={i}>
                        {word} {i === 0 && <br />}
                      </React.Fragment>
                    ))}
                  </h1>
                  <p className="text-foreground/60 text-lg max-w-xl leading-relaxed font-light">
                    {plantInfo?.description}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-6">
                  {[
                    { label: "Water Cycle", value: plantInfo?.careInstructions.watering },
                    { label: "Light Level", value: plantInfo?.careInstructions.sunlight },
                    { label: "Humidity", value: plantInfo?.careInstructions.temperature },
                  ].map((item, i) => (
                    <div key={i} className="glass p-8 rounded-[24px] space-y-3">
                      <span className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold block">{item.label}</span>
                      <div className="text-xl font-medium text-white">{item.value}</div>
                    </div>
                  ))}
                </div>

                <div className="glass p-10 rounded-[32px] relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Leaf className="w-32 h-32 rotate-12" />
                  </div>
                  <h2 className="text-[12px] uppercase tracking-[0.3em] text-primary font-bold mb-8">Care Instructions</h2>
                  <div className="space-y-6 max-w-2xl">
                    {[
                      plantInfo?.careInstructions.soil,
                      plantInfo?.careInstructions.fertilizing,
                      `Fun Fact: ${plantInfo?.funFact}`
                    ].map((text, i) => (
                      <div key={i} className="flex gap-4 items-start text-foreground/70 leading-relaxed text-base font-light">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                        <p>{text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button 
                    onClick={() => setIsChatting(true)} 
                    variant="outline"
                    className="btn-pill border-primary/30 text-primary hover:bg-primary/10 h-14 px-10"
                  >
                    <MessageSquare className="w-4 h-4 mr-3" />
                    Consult AI Expert
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Chat Dialog - Minimal & Immersive */}
      <AnimatePresence>
        {isChatting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-xl flex items-center justify-center p-8"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-4xl h-[80vh] bg-popover border border-white/10 rounded-[40px] overflow-hidden flex flex-col shadow-2xl"
            >
              <div className="p-8 border-b border-white/5 flex items-center justify-between bg-black/20">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary">
                    <Leaf className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-xl font-light text-white tracking-tight">AI Botanist</h3>
                    <p className="text-[10px] uppercase tracking-widest text-primary font-bold">Expert Consultation</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsChatting(false)} className="rounded-full hover:bg-white/5">
                  <X className="w-6 h-6" />
                </Button>
              </div>

              <ScrollArea ref={scrollAreaRef} className="flex-1 p-10">
                <div className="space-y-8 max-w-3xl mx-auto">
                  {messages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[85%] p-6 rounded-[24px] ${
                        msg.role === 'user' 
                          ? 'bg-primary text-primary-foreground rounded-tr-none' 
                          : 'bg-white/5 text-foreground/90 rounded-tl-none border border-white/5'
                      }`}>
                        <p className="text-base leading-relaxed font-light whitespace-pre-wrap">{msg.text}</p>
                      </div>
                    </motion.div>
                  ))}
                  {isSending && (
                    <div className="flex justify-start">
                      <div className="bg-white/5 p-6 rounded-[24px] rounded-tl-none border border-white/5">
                        <Loader2 className="w-5 h-5 animate-spin text-primary" />
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>

              <div className="p-8 border-t border-white/5 bg-black/20">
                <form 
                  className="max-w-3xl mx-auto flex gap-4" 
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                >
                  <Input 
                    placeholder="Ask about propagation, seasonal care, or troubleshooting..." 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="h-16 rounded-2xl bg-white/5 border-white/10 focus-visible:ring-primary text-lg px-6"
                  />
                  <Button type="submit" size="icon" disabled={isSending || !input.trim()} className="w-16 h-16 rounded-2xl bg-primary text-primary-foreground shrink-0 hover:scale-105 transition-transform">
                    <Send className="w-6 h-6" />
                  </Button>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
