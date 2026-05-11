"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { AnimatedPage, GlassCard, NeonButton, Typewriter, LoadingRing } from "@/components/ui";
import { Search, BookOpen, FileText, Play, ChevronDown, ChevronUp, Sparkles, Brain, Video, Globe, Bookmark, BookmarkCheck, Check } from "lucide-react";
import { askGemini } from "@/lib/gemini";
import { storage } from "@/lib/storage";
import { saveResource } from "@/lib/saved";
import { useAuth } from "@/context/AuthContext";

interface Topic {
  name: string;
  resources: {
    articles: Array<{
      title: string;
      url: string;
      description: string;
      favicon?: string;
    }>;
    videos: Array<{
      title: string;
      videoId: string;
      thumbnail: string;
      channel: string;
    }>;
  };
  notes?: string;
  samplePaper?: string;
  isLoading: boolean;
  isExpanded: boolean;
  isSaved?: boolean;
  isSaving?: boolean;
}

export default function ResourceFinder() {
  const { userId } = useAuth();
  const [syllabus, setSyllabus] = useState("");
  const [topics, setTopics] = useState<Topic[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState("");
  const [profile] = useState(storage.getProfile());

  const breakSyllabusIntoTopics = async (syllabusText: string): Promise<string[]> => {
    const prompt = `Here is a student's syllabus: ${syllabusText}. Break this into individual topics as a JSON array of strings. Return only the JSON array, nothing else.`;
    const response = await askGemini(prompt);
    try {
      return JSON.parse(response);
    } catch {
      return response.split('\n').filter((line: string) => line.trim()).map((line: string) => line.replace(/["']/g, '').trim());
    }
  };

  const searchTavily = async (query: string) => {
    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-id': userId ?? '',
        },
        body: JSON.stringify({
          query: query,
          grade: profile?.grade || ''
        })
      });
      
      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('Too many requests. Please wait before trying again.');
        }
        throw new Error('Search failed');
      }
      
      const data = await response.json();
      return data.articles || [];
    } catch (error) {
      console.error('Search error:', error);
      return [];
    }
  };

  const searchYouTube = async (query: string) => {
    try {
      const userIdHeader = userId || '';
      const response = await fetch('/api/youtube', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-id': userIdHeader
        },
        body: JSON.stringify({
          query: query
        })
      });
      
      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('Too many requests. Please wait before trying again.');
        }
        throw new Error('YouTube search failed');
      }

      const data = await response.json();
      return data.videos || [];
    } catch (error) {
      console.error('YouTube error:', error);
      return [];
    }
  };

  const generateNotes = async (topic: string, resources: any[]) => {
    const resourceSummaries = resources.map(r => `${r.title}: ${r.description || ''}`).join('\n');
    const prompt = `You are StudyPilot. Based on these resources about ${topic}: ${resourceSummaries}. Generate clear, structured study notes with headings, bullet points, key terms highlighted with **bold**. Make it easy to understand for a ${profile?.grade || ''} student.`;
    return await askGemini(prompt);
  };

  const generateSamplePaper = async (topic: string) => {
    const prompt = `You are StudyPilot. Generate a sample paper with 10 questions about ${topic} appropriate for a ${profile?.grade || ''} student. Mix question types: MCQ, short answer, long answer. Format clearly with question numbers. After all questions, add an ANSWERS section.`;
    return await askGemini(prompt);
  };

  const handleFindResources = async () => {
    if (!syllabus.trim()) return;
    
    setIsProcessing(true);
    setCurrentStep("Breaking down syllabus into topics...");
    
    try {
      const topicNames = await breakSyllabusIntoTopics(syllabus);
      const initialTopics: Topic[] = topicNames.map(name => ({
        name,
        resources: { articles: [], videos: [] },
        isLoading: true,
        isExpanded: false
      }));
      
      setTopics(initialTopics);
      
      for (let i = 0; i < topicNames.length; i++) {
        const topicName = topicNames[i];
        setCurrentStep(`Finding resources for: ${topicName}`);
        
        const [articles, videos] = await Promise.all([
          searchTavily(topicName),
          searchYouTube(topicName)
        ]);
        
        setTopics(prev => prev.map((topic, index) => 
          index === i 
            ? { ...topic, resources: { articles, videos }, isLoading: false }
            : topic
        ));
      }
      
      setCurrentStep("Resources found! Explore your topics below.");
    } catch (error) {
      console.error('Error:', error);
      setCurrentStep("Something went wrong. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleTopic = (index: number) => {
    setTopics(prev => prev.map((topic, i) => 
      i === index ? { ...topic, isExpanded: !topic.isExpanded } : topic
    ));
  };

  const handleGenerateNotes = async (topicIndex: number) => {
    setTopics(prev => prev.map((topic, i) => 
      i === topicIndex ? { ...topic, isLoading: true } : topic
    ));
    
    const topic = topics[topicIndex];
    const allResources = [...topic.resources.articles, ...topic.resources.videos];
    const notes = await generateNotes(topic.name, allResources);
    
    setTopics(prev => prev.map((topic, i) => 
      i === topicIndex ? { ...topic, notes, isLoading: false } : topic
    ));
  };

  const handleGenerateSamplePaper = async (topicIndex: number) => {
    const topic = topics[topicIndex];
    setTopics(prev => prev.map((t, i) => 
      i === topicIndex ? { ...t, isLoading: true } : t
    ));
    
    try {
      const paper = await generateSamplePaper(topic.name);
      setTopics(prev => prev.map((t, i) => 
        i === topicIndex ? { ...t, samplePaper: paper, isLoading: false } : t
      ));
    } catch (error) {
      console.error('Error generating sample paper:', error);
      setTopics(prev => prev.map((t, i) => 
        i === topicIndex ? { ...t, isLoading: false } : t
      ));
    }
  };

  const handleSaveResource = async (topicIndex: number) => {
    const topic = topics[topicIndex];
    
    setTopics(prev => prev.map((t, i) => 
      i === topicIndex ? { ...t, isSaving: true } : t
    ));
    
    try {
      if (!userId) {
        throw new Error('User must be logged in to save resources');
      }
      const userId_safe = userId as string;
      const success = await saveResource(
        userId_safe,
        topic.name,
        topic.resources.articles ?? [],
        topic.resources.videos ?? [],
        topic.notes ?? '',
        topic.samplePaper ?? ''
     );
      
      if (success) {
        setTopics(prev => prev.map((t, i) => 
          i === topicIndex ? { ...t, isSaved: true, isSaving: false } : t
        ));
      } else {
        setTopics(prev => prev.map((t, i) => 
          i === topicIndex ? { ...t, isSaving: false } : t
        ));
      }
    } catch (error) {
      console.error('Error saving resource:', error);
      setTopics(prev => prev.map((t, i) => 
        i === topicIndex ? { ...t, isSaving: false } : t
      ));
    }
  };

  return (
    <AnimatedPage>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-electric via-cyan-400 to-amber-400 bg-clip-text text-transparent mb-2">
            Resource Finder
          </h1>
          <p className="text-white/70">Discover amazing learning resources for any topic</p>
        </motion.div>

        <GlassCard className="p-6">
          <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-electric/20 to-cyan-400/20 border border-white/10">
            <h3 className="text-lg font-semibold text-cyan-200 mb-3">What Resource Finder Can Do For You</h3>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-electric/30 flex items-center justify-center flex-shrink-0">
                  <Globe className="w-4 h-4 text-electric" />
                </div>
                <div>
                  <h4 className="font-medium text-white">Find Learning Resources</h4>
                  <p className="text-sm text-white/70">YouTube videos, articles, and educational websites</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-cyan-400/30 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-4 h-4 text-cyan-300" />
                </div>
                <div>
                  <h4 className="font-medium text-white">Generate AI Notes</h4>
                  <p className="text-sm text-white/70">Structured study notes from found resources</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-400/30 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4 text-amber-300" />
                </div>
                <div>
                  <h4 className="font-medium text-white">Create Sample Papers</h4>
                  <p className="text-sm text-white/70">Practice questions with mixed formats</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-400/30 flex items-center justify-center flex-shrink-0">
                  <Brain className="w-4 h-4 text-purple-300" />
                </div>
                <div>
                  <h4 className="font-medium text-white">Grade-Appropriate Content</h4>
                  <p className="text-sm text-white/70">Tailored to your educational level</p>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-cyan-300 mb-2">
                Enter Your Syllabus
              </label>
              <textarea
                value={syllabus}
                onChange={(e) => setSyllabus(e.target.value)}
                placeholder="Paste your entire syllabus here, or type topics one per line..."
                className="w-full h-32 rounded-xl bg-white/5 border border-white/20 p-4 text-white placeholder-white/50 focus:border-cyan-400 focus:outline-none resize-none"
              />
            </div>
            
            <NeonButton
              onClick={handleFindResources}
              disabled={!syllabus.trim() || isProcessing}
              className="w-full py-3 flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <LoadingRing />
                  <span>{currentStep}</span>
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Find Resources
                </>
              )}
            </NeonButton>
          </div>
        </GlassCard>

        <AnimatePresence>
          {topics.map((topic, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <GlassCard className="overflow-hidden">
                <div
                  className="p-6 cursor-pointer"
                  onClick={() => toggleTopic(index)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-electric to-cyan-400 flex items-center justify-center">
                        <Brain className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-xl font-semibold text-white">{topic.name}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      {/* Save Resource Button */}
                      <motion.button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSaveResource(index);
                        }}
                        disabled={topic.isSaving}
                        whileHover={{ scale: topic.isSaving ? 1 : 1.05 }}
                        whileTap={{ scale: topic.isSaving ? 1 : 0.95 }}
                        className={`p-2 rounded-lg transition-all duration-200 ${
                          topic.isSaved 
                            ? "bg-amber-500/30 border border-amber-400/50 text-amber-300" 
                            : "bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 hover:bg-cyan-500/30"
                        }`}
                        title={topic.isSaved ? "Already saved" : "Save resources"}
                      >
                        {topic.isSaving ? (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full"
                          />
                        ) : topic.isSaved ? (
                          <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 0.6, repeat: Infinity }}
                          >
                            <BookmarkCheck className="w-4 h-4" />
                          </motion.div>
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </motion.button>
                      {topic.isLoading && <LoadingRing />}
                      {topic.isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                </div>

                <AnimatePresence>
                  {topic.isExpanded && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      className="border-t border-white/20"
                    >
                      <div className="p-6 space-y-6">
                        {/* Videos Section */}
                        {topic.resources.videos.length > 0 && (
                          <div>
                            <h4 className="text-lg font-semibold text-cyan-300 mb-3 flex items-center gap-2">
                              <Video className="w-5 h-5" />
                              Educational Videos
                            </h4>
                            <div className="flex gap-4 overflow-x-auto pb-2">
                              {topic.resources.videos.map((video, vIndex) => (
                                <a
                                  key={vIndex}
                                  href={`https://youtube.com/watch?v=${video.videoId}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex-shrink-0 group"
                                >
                                  <div className="relative">
                                    <Image
                                      src={video.thumbnail}
                                      alt={video.title}
                                      width={192}
                                      height={112}
                                      className="w-48 h-28 rounded-lg object-cover group-hover:opacity-80 transition-opacity"
                                      loading="lazy"
                                    />
                                    <div className="absolute inset-0 bg-black/40 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                      <Play className="w-8 h-8 text-white" />
                                    </div>
                                  </div>
                                  <p className="mt-2 text-sm text-white/80 line-clamp-2">{video.title}</p>
                                  <p className="text-xs text-white/60">{video.channel}</p>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Articles Section */}
                        {topic.resources.articles.length > 0 && (
                          <div>
                            <h4 className="text-lg font-semibold text-amber-300 mb-3 flex items-center gap-2">
                              <Globe className="w-5 h-5" />
                              Articles & Websites
                            </h4>
                            <div className="space-y-3">
                              {topic.resources.articles.map((article, aIndex) => (
                                <a
                                  key={aIndex}
                                  href={article.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block p-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                                >
                                  <div className="flex items-start gap-3">
                                    {article.favicon && (
                                      <Image
                                        src={article.favicon}
                                        alt=""
                                        width={20}
                                        height={20}
                                        className="w-5 h-5 rounded-sm flex-shrink-0"
                                        loading="lazy"
                                      />
                                    )}
                                    <div className="flex-1">
                                      <h5 className="font-medium text-white">{article.title}</h5>
                                      <p className="text-sm text-white/70 mt-1">{article.description}</p>
                                    </div>
                                  </div>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                          <NeonButton
                            onClick={() => handleGenerateNotes(index)}
                            disabled={topic.isLoading}
                            className="flex-1 bg-gradient-to-r from-electric to-purple-500"
                          >
                            <Sparkles className="w-4 h-4" />
                            Generate Notes
                          </NeonButton>
                          <NeonButton
                            onClick={() => handleGenerateSamplePaper(index)}
                            disabled={topic.isLoading}
                            className="flex-1 bg-gradient-to-r from-cyan-400 to-blue-500"
                          >
                            <FileText className="w-4 h-4" />
                            Generate Sample Paper
                          </NeonButton>
                        </div>

                        {/* Generated Content */}
                        {topic.notes && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-4 rounded-lg bg-electric/10 border border-electric/30"
                          >
                            <h5 className="font-semibold text-electric mb-2">Generated Notes</h5>
                            <div className="prose prose-invert max-w-none">
                              <Typewriter text={topic.notes} className="text-white/90 whitespace-pre-line" />
                            </div>
                          </motion.div>
                        )}

                        {topic.samplePaper && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-4 rounded-lg bg-cyan-400/10 border border-cyan-400/30"
                          >
                            <h5 className="font-semibold text-cyan-300 mb-2">Sample Paper</h5>
                            <div className="prose prose-invert max-w-none">
                              <Typewriter text={topic.samplePaper} className="text-white/90 whitespace-pre-line" />
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </AnimatedPage>
  );
}
