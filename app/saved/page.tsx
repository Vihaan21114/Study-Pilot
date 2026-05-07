"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedPage, GlassCard, LoadingRing, NeonButton } from "@/components/ui";
import { 
  getSavedNotes, 
  getSavedPapers, 
  getSavedResources, 
  deleteNote, 
  deletePaper, 
  deleteResource 
} from "@/lib/saved";
import { useAuth } from "@/context/AuthContext";
import { 
  Bookmark, 
  Trash2, 
  Calendar, 
  BookOpen, 
  FileText, 
  Video, 
  Globe, 
  ChevronDown, 
  ChevronUp 
} from "lucide-react";
import { SavedNote, SavedPaper, SavedResource } from "@/lib/saved";

export default function SavedPage() {
  const { userId } = useAuth();
  const [activeTab, setActiveTab] = useState<"notes" | "papers" | "resources">("notes");
  const [savedNotes, setSavedNotes] = useState<SavedNote[]>([]);
  const [savedPapers, setSavedPapers] = useState<SavedPaper[]>([]);
  const [savedResources, setSavedResources] = useState<SavedResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadSavedContent();
  }, []);

  const loadSavedContent = async () => {
    if (!userId) return;
    
    setLoading(true);
    try {
      const [notes, papers, resources] = await Promise.all([
        getSavedNotes(userId),
        getSavedPapers(userId),
        getSavedResources(userId)
      ]);
      
      setSavedNotes(notes);
      setSavedPapers(papers);
      setSavedResources(resources);
    } catch (error) {
      console.error('Error loading saved content:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpanded = (itemId: string) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!userId) return;
    
    try {
      await deleteNote(userId, noteId);
      setSavedNotes(prev => prev.filter(note => note.id !== noteId));
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  const handleDeletePaper = async (paperId: string) => {
    if (!userId) return;
    
    try {
      await deletePaper(userId, paperId);
      setSavedPapers(prev => prev.filter(paper => paper.id !== paperId));
    } catch (error) {
      console.error('Error deleting paper:', error);
    }
  };

  const handleDeleteResource = async (resourceId: string) => {
    if (!userId) return;
    
    try {
      await deleteResource(userId, resourceId);
      setSavedResources(prev => prev.filter(resource => resource.id !== resourceId));
    } catch (error) {
      console.error('Error deleting resource:', error);
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const tabs = [
    { id: 'notes', label: 'Notes', icon: BookOpen, count: savedNotes.length },
    { id: 'papers', label: 'Sample Papers', icon: FileText, count: savedPapers.length },
    { id: 'resources', label: 'Resources', icon: Video, count: savedResources.length }
  ];

  if (loading) {
    return (
      <AnimatedPage>
        <div className="flex justify-center items-center min-h-[50vh]">
          <LoadingRing />
        </div>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage>
      <div className="space-y-6">
        {/* Header */}
        <GlassCard className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-purple-500 flex items-center justify-center">
              <Bookmark className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                Saved Library
              </h1>
              <p className="text-white/70">Your collection of saved study materials</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 p-1 bg-white/5 rounded-xl">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <motion.button
                  key={tab.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? "bg-gradient-to-r from-amber-400/20 to-purple-400/20 border border-amber-400/30 text-amber-300"
                      : "text-white/70 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.count > 0 && (
                    <span className="px-2 py-1 text-xs rounded-full bg-white/20">
                      {tab.count}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </GlassCard>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === "notes" && (
            <motion.div
              key="notes"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {savedNotes.length === 0 ? (
                <GlassCard className="p-12 text-center">
                  <BookOpen className="w-16 h-16 text-white/30 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No saved notes yet</h3>
                  <p className="text-white/70">Generate and save notes to see them here</p>
                </GlassCard>
              ) : (
                savedNotes.map((note) => (
                  <GlassCard key={note.id} className="overflow-hidden">
                    <div 
                      className="p-6 cursor-pointer"
                      onClick={() => toggleExpanded(note.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-white mb-2">{note.title}</h3>
                          <div className="flex items-center gap-4 text-sm text-white/70">
                            <span className="flex items-center gap-1">
                              <BookOpen className="w-4 h-4" />
                              {note.subject}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {formatDate(note.savedAt)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteNote(note.id);
                            }}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            className="p-2 rounded-lg bg-red-500/20 border border-red-500/30 text-red-300 hover:bg-red-500/30 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                          {expandedItems.has(note.id) ? (
                            <ChevronUp className="w-5 h-5 text-white/70" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-white/70" />
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <AnimatePresence>
                      {expandedItems.has(note.id) && (
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: "auto" }}
                          exit={{ height: 0 }}
                          className="border-t border-white/20"
                        >
                          <div className="p-6">
                            <div className="prose prose-invert max-w-none">
                              <div className="whitespace-pre-wrap text-white/90 leading-relaxed">
                                {note.content}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </GlassCard>
                ))
              )}
            </motion.div>
          )}

          {activeTab === "papers" && (
            <motion.div
              key="papers"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {savedPapers.length === 0 ? (
                <GlassCard className="p-12 text-center">
                  <FileText className="w-16 h-16 text-white/30 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No saved papers yet</h3>
                  <p className="text-white/70">Generate and save sample papers to see them here</p>
                </GlassCard>
              ) : (
                savedPapers.map((paper) => (
                  <GlassCard key={paper.id} className="overflow-hidden">
                    <div 
                      className="p-6 cursor-pointer"
                      onClick={() => toggleExpanded(paper.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-white mb-2">{paper.topic}</h3>
                          <div className="flex items-center gap-4 text-sm text-white/70">
                            <span className="flex items-center gap-1">
                              <FileText className="w-4 h-4" />
                              {paper.subject}
                            </span>
                            <span className="px-2 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs">
                              {paper.difficulty}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {formatDate(paper.savedAt)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeletePaper(paper.id);
                            }}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            className="p-2 rounded-lg bg-red-500/20 border border-red-500/30 text-red-300 hover:bg-red-500/30 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                          {expandedItems.has(paper.id) ? (
                            <ChevronUp className="w-5 h-5 text-white/70" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-white/70" />
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <AnimatePresence>
                      {expandedItems.has(paper.id) && (
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: "auto" }}
                          exit={{ height: 0 }}
                          className="border-t border-white/20"
                        >
                          <div className="p-6">
                            <div className="space-y-4">
                              {paper.questions.map((question, index) => (
                                <div key={index} className="border-l-4 border-purple-400/30 pl-4">
                                  <p className="font-medium text-white mb-2">Q{index + 1}: {question}</p>
                                  <p className="text-white/70 text-sm">A{index + 1}: {paper.answers[index]}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </GlassCard>
                ))
              )}
            </motion.div>
          )}

          {activeTab === "resources" && (
            <motion.div
              key="resources"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {savedResources.length === 0 ? (
                <GlassCard className="p-12 text-center">
                  <Video className="w-16 h-16 text-white/30 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No saved resources yet</h3>
                  <p className="text-white/70">Find and save resources to see them here</p>
                </GlassCard>
              ) : (
                savedResources.map((resource) => (
                  <GlassCard key={resource.id} className="overflow-hidden">
                    <div 
                      className="p-6 cursor-pointer"
                      onClick={() => toggleExpanded(resource.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-white mb-2">{resource.topic}</h3>
                          <div className="flex items-center gap-4 text-sm text-white/70">
                            <span className="flex items-center gap-1">
                              <Video className="w-4 h-4" />
                              {resource.videos.length} videos
                            </span>
                            <span className="flex items-center gap-1">
                              <Globe className="w-4 h-4" />
                              {resource.articles.length} articles
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {formatDate(resource.savedAt)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteResource(resource.id);
                            }}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            className="p-2 rounded-lg bg-red-500/20 border border-red-500/30 text-red-300 hover:bg-red-500/30 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                          {expandedItems.has(resource.id) ? (
                            <ChevronUp className="w-5 h-5 text-white/70" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-white/70" />
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <AnimatePresence>
                      {expandedItems.has(resource.id) && (
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: "auto" }}
                          exit={{ height: 0 }}
                          className="border-t border-white/20"
                        >
                          <div className="p-6 space-y-6">
                            {/* Videos */}
                            {resource.videos.length > 0 && (
                              <div>
                                <h4 className="text-lg font-semibold text-cyan-300 mb-3 flex items-center gap-2">
                                  <Video className="w-5 h-5" />
                                  Videos
                                </h4>
                                <div className="space-y-2">
                                  {resource.videos.map((video, index) => (
                                    <a
                                      key={index}
                                      href={`https://youtube.com/watch?v=${video.videoId}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                                    >
                                      <img
                                        src={video.thumbnail}
                                        alt={video.title}
                                        className="w-16 h-12 rounded object-cover"
                                      />
                                      <div className="flex-1">
                                        <p className="text-white font-medium">{video.title}</p>
                                        <p className="text-white/70 text-sm">{video.channel}</p>
                                      </div>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Articles */}
                            {resource.articles.length > 0 && (
                              <div>
                                <h4 className="text-lg font-semibold text-amber-300 mb-3 flex items-center gap-2">
                                  <Globe className="w-5 h-5" />
                                  Articles
                                </h4>
                                <div className="space-y-2">
                                  {resource.articles.map((article, index) => (
                                    <a
                                      key={index}
                                      href={article.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="block p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                                    >
                                      <p className="text-white font-medium">{article.title}</p>
                                      <p className="text-white/70 text-sm">{article.description}</p>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Notes */}
                            {resource.notes && (
                              <div>
                                <h4 className="text-lg font-semibold text-purple-300 mb-3">Generated Notes</h4>
                                <div className="p-4 rounded-lg bg-white/5">
                                  <div className="whitespace-pre-wrap text-white/90 text-sm">
                                    {resource.notes}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Sample Paper */}
                            {resource.samplePaper && (
                              <div>
                                <h4 className="text-lg font-semibold text-green-300 mb-3">Sample Paper</h4>
                                <div className="p-4 rounded-lg bg-white/5">
                                  <div className="whitespace-pre-wrap text-white/90 text-sm">
                                    {resource.samplePaper}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </GlassCard>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AnimatedPage>
  );
}
