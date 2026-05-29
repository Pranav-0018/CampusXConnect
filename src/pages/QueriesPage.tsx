import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { db } from '../lib/supabase';
import { Skeleton, QuerySkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { 
  HelpCircle, MessageSquare, ChevronRight, CheckCircle, Send, 
  HelpCircle as QuestionIcon, GraduationCap, Clock, AlertCircle, Plus, X 
} from 'lucide-react';
import { motion } from 'framer-motion';
import type { Query, QueryAnswer } from '../lib/mockSupabase';

export const QueriesPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [queries, setQueries] = useState<Query[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuery, setSelectedQuery] = useState<Query | null>(null);
  const [answers, setAnswers] = useState<QueryAnswer[]>([]);
  const [loadingAnswers, setLoadingAnswers] = useState(false);
  const [newAnswerText, setNewAnswerText] = useState('');
  
  // Ask Question Form
  const [isAsking, setIsAsking] = useState(false);
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [submittingQuery, setSubmittingQuery] = useState(false);
  
  const [filter, setFilter] = useState<'all' | 'unanswered' | 'answered'>('all');

  const loadQueries = async (selectFirst = false) => {
    try {
      const allQueries = (await db.getQueries()) || [];
      setQueries(allQueries);

      if (allQueries.length > 0 && (selectFirst || !selectedQuery)) {
        handleSelectQuery(allQueries[0]);
      } else if (selectedQuery) {
        // Refresh selected query
        const updatedSelected = allQueries.find(q => q.id === selectedQuery.id);
        if (updatedSelected) setSelectedQuery(updatedSelected);
      }
    } catch (err) {
      console.error('Failed to load queries:', err);
      showToast('Could not load forum queries.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueries(true);
    const sub = db.subscribe('queries', () => loadQueries(false));
    return () => sub.unsubscribe();
  }, [user]);

  const handleSelectQuery = async (query: Query) => {
    setSelectedQuery(query);
    setLoadingAnswers(true);
    try {
      const answersList = await db.getQueryAnswers(query.id);
      setAnswers(answersList);
    } catch (err) {
      console.error('Failed to load query answers:', err);
    } finally {
      setLoadingAnswers(false);
    }
  };

  const handleAskQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !content.trim()) {
      showToast('Please fill out subject and question details!', 'warning');
      return;
    }

    setSubmittingQuery(true);
    try {
      const newQ = await db.askQuery(subject, content);
      showToast('Question posted! Faculty and classmates have been notified.', 'success');
      setIsAsking(false);
      setSubject('');
      setContent('');
      await loadQueries(false);
      handleSelectQuery(newQ);
    } catch (err: any) {
      showToast(err.message || 'Failed to post query.', 'error');
    } finally {
      setSubmittingQuery(false);
    }
  };

  const handleSendAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuery || !newAnswerText.trim()) return;

    try {
      const newAns = await db.answerQuery(selectedQuery.id, newAnswerText);
      setAnswers(prev => [...prev, newAns]);
      setNewAnswerText('');
      showToast('Answer submitted! +30 Contribution Points', 'success');
      
      // Update local query state to resolved
      setQueries(prev => prev.map(q => {
        if (q.id === selectedQuery.id) {
          return { ...q, status: 'answered' };
        }
        return q;
      }));
      setSelectedQuery(prev => prev ? { ...prev, status: 'answered' } : null);
    } catch (err: any) {
      showToast(err.message || 'Failed to send answer.', 'error');
    }
  };

  const filteredQueries = queries.filter(q => {
    if (filter === 'unanswered') return q.status === 'unanswered';
    if (filter === 'answered') return q.status === 'answered';
    return true;
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-[calc(100vh-170px)]">
      
      {/* Left Column (List of queries) */}
      <div className="md:col-span-5 bg-white/70 border border-gray-150 rounded-2xl p-4 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm flex flex-col justify-between h-full">
        <div className="flex flex-col h-full overflow-hidden">
          {/* Header */}
          <div className="flex justify-between items-center mb-3 flex-shrink-0">
            <h3 className="text-sm font-bold text-gray-850 dark:text-gray-250 font-poppins">
              Queries Portal
            </h3>
            {user?.role === 'student' && (
              <button
                onClick={() => setIsAsking(!isAsking)}
                className="p-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 dark:bg-violet-950/40 dark:hover:bg-violet-900 text-violet-600 dark:text-violet-400 flex items-center gap-1 text-[10px] font-bold"
              >
                {isAsking ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                <span>{isAsking ? 'Cancel' : 'Ask'}</span>
              </button>
            )}
          </div>

          {/* Filter Tab Row */}
          {!isAsking && (
            <div className="flex border-b border-gray-100 dark:border-gray-800/50 mb-3 flex-shrink-0 pb-1.5 gap-2 text-[10px] font-bold text-gray-450 dark:text-gray-550 uppercase">
              {['all', 'unanswered', 'answered'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab as any)}
                  className={`pb-1 px-1 transition-all border-b-2 ${
                    filter === tab
                      ? 'border-violet-500 text-violet-650 dark:text-violet-400 font-bold'
                      : 'border-transparent hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          )}

          {/* Questions Stack / Form Container */}
          <div className="flex-grow overflow-y-auto pr-1">
            {isAsking ? (
              <form onSubmit={handleAskQuery} className="flex flex-col gap-3 py-1 text-xs">
                <div>
                  <label className="block font-semibold text-gray-500 dark:text-gray-450 mb-1 uppercase tracking-wider text-[10px]">
                    Subject / Topic
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Python telemetry logs, Vite split chunks"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500 font-inter"
                    disabled={submittingQuery}
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-500 dark:text-gray-455 mb-1 uppercase tracking-wider text-[10px]">
                    Question Details
                  </label>
                  <textarea
                    required
                    placeholder="Describe your error or what you want to achieve..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={6}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-800 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500 resize-none font-inter"
                    disabled={submittingQuery}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingQuery}
                  className="w-full py-2 px-4 rounded-xl bg-violet-650 hover:bg-violet-755 text-white font-semibold flex items-center justify-center gap-1.5"
                >
                  <span>Post Question</span>
                </button>
              </form>
            ) : loading ? (
              <div className="flex flex-col gap-3">
                <QuerySkeleton />
                <QuerySkeleton />
              </div>
            ) : filteredQueries.length > 0 ? (
              <div className="flex flex-col gap-2.5">
                {filteredQueries.map(q => {
                  const isSelected = selectedQuery?.id === q.id;
                  return (
                    <button
                      key={q.id}
                      onClick={() => handleSelectQuery(q)}
                      className={`text-left p-3.5 rounded-xl border transition-all flex items-start gap-2.5 ${
                        isSelected
                          ? 'border-violet-300 bg-violet-500/5 dark:border-violet-850 dark:bg-violet-950/20'
                          : 'border-gray-100 hover:border-gray-250 dark:border-gray-805/40 dark:hover:border-gray-800 hover:bg-gray-50/30'
                      }`}
                    >
                      <div className="flex-grow min-w-0">
                        <div className="flex justify-between items-center gap-2 mb-1.5">
                          <span className="px-2 py-0.5 rounded bg-violet-50 dark:bg-violet-950/40 border border-violet-100 dark:border-violet-900/40 text-[9px] font-bold text-violet-600 dark:text-violet-400 uppercase">
                            {q.subject}
                          </span>
                          <span className={`text-[9px] font-bold uppercase ${
                            q.status === 'answered' ? 'text-emerald-500' : 'text-amber-500'
                          }`}>
                            {q.status}
                          </span>
                        </div>
                        <h4 className="text-xs font-semibold text-gray-800 dark:text-gray-200 line-clamp-1 mb-1 font-poppins">
                          {q.content}
                        </h4>
                        <span className="text-[9px] text-gray-400 dark:text-gray-550 block truncate">
                          Asked by: {q.student?.full_name}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-300 self-center flex-shrink-0" />
                    </button>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="No Queries Found"
                description="No queries match this filter. Student questions will show up here."
                icon="query"
              />
            )}
          </div>
        </div>
      </div>

      {/* Right Column (Answer Thread for selected query) */}
      <div className="md:col-span-7 bg-white/70 border border-gray-150 rounded-2xl p-5 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm flex flex-col justify-between h-full overflow-hidden">
        {selectedQuery ? (
          <div className="flex flex-col h-full justify-between overflow-hidden">
            {/* Scrollable Thread */}
            <div className="flex-grow overflow-y-auto mb-4 pr-1">
              
              {/* Question Header Card */}
              <div className="border-b border-gray-100 dark:border-gray-800/50 pb-4 mb-4">
                <div className="flex items-center gap-2.5 mb-3">
                  <Link to={`/profile/${selectedQuery.student_id}`} className="flex-shrink-0">
                    <img
                      src={selectedQuery.student?.avatar_url}
                      alt={selectedQuery.student?.full_name}
                      className="w-9 h-9 rounded-full object-cover border border-violet-100 dark:border-gray-800 hover:scale-105 transition-transform"
                    />
                  </Link>
                  <div>
                    <Link to={`/profile/${selectedQuery.student_id}`} className="hover:text-violet-650 dark:hover:text-violet-400 transition-colors">
                      <h4 className="text-xs font-bold text-gray-855 dark:text-gray-150">
                        {selectedQuery.student?.full_name}
                      </h4>
                    </Link>
                    <p className="text-[9px] text-gray-400 dark:text-gray-550">
                      {selectedQuery.student?.year} • {selectedQuery.student?.department} • {new Date(selectedQuery.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-400 px-2 py-0.5 rounded border border-violet-200/50 dark:border-violet-900/50">
                    {selectedQuery.subject}
                  </span>
                  <div className="flex items-center gap-1 text-[9px] text-gray-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Active Topic</span>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap font-inter">
                  {selectedQuery.content}
                </p>
              </div>

              {/* Answers Thread List */}
              <div className="flex flex-col gap-3">
                <h4 className="text-[10px] font-bold uppercase text-gray-450 dark:text-gray-500 tracking-wider mb-1 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-violet-400" />
                  <span>Answers Thread ({answers.length})</span>
                </h4>

                {loadingAnswers ? (
                  <Skeleton className="w-full h-20 rounded-xl" />
                ) : answers.length > 0 ? (
                  answers.map(ans => (
                    <div 
                      key={ans.id}
                      className="p-4 rounded-2xl bg-gray-50/50 border border-gray-100 dark:bg-gray-950/20 dark:border-gray-805/40 flex gap-3 items-start"
                    >
                      <Link to={`/profile/${ans.author_id}`} className="flex-shrink-0">
                        <img
                          src={ans.author?.avatar_url}
                          alt={ans.author?.full_name}
                          className="w-8 h-8 rounded-full border border-violet-100 dark:border-gray-800 object-cover mt-0.5 hover:scale-105 transition-transform"
                        />
                      </Link>
                      <div className="flex-grow min-w-0">
                        <div className="flex justify-between items-center gap-2 mb-1.5">
                          <span className="text-xs font-bold text-gray-800 dark:text-gray-200 truncate flex items-center gap-1">
                            <Link to={`/profile/${ans.author_id}`} className="hover:text-violet-650 dark:hover:text-violet-400 transition-colors">
                              {ans.author?.full_name}
                            </Link>
                            {ans.author?.role === 'teacher' && (
                              <span className="text-[9px] px-1.5 py-0.2 rounded bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-400 border border-violet-200/50 dark:border-violet-900/40 uppercase ml-1">
                                Faculty
                              </span>
                            )}
                          </span>
                          <span className="text-[9px] text-gray-400">
                            {new Date(ans.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs text-gray-650 dark:text-gray-300 leading-relaxed font-inter whitespace-pre-wrap">
                          {ans.content}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 border border-dashed border-gray-150 dark:border-gray-800/80 rounded-2xl text-gray-450 dark:text-gray-500 text-xs">
                    No answers submitted yet.
                  </div>
                )}
              </div>

            </div>

            {/* Answer Input fields (Seniors/Teachers can answer) */}
            {user && (
              <form onSubmit={handleSendAnswer} className="flex gap-2 items-end border-t border-gray-100 dark:border-gray-800/50 pt-4 flex-shrink-0">
                <textarea
                  placeholder="Provide details or explain steps to resolve the query..."
                  value={newAnswerText}
                  onChange={(e) => setNewAnswerText(e.target.value)}
                  rows={2}
                  className="flex-grow px-4 py-2.5 text-xs rounded-xl border border-gray-200 dark:border-gray-800 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500 resize-none font-inter"
                />
                <button
                  type="submit"
                  disabled={!newAnswerText.trim()}
                  className="p-3.5 rounded-xl bg-violet-650 hover:bg-violet-755 text-white active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition-all flex items-center justify-center"
                  title="Submit response"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}

          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-6">
            <QuestionIcon className="w-12 h-12 text-gray-300 dark:text-gray-700 stroke-[1.2] mb-3" />
            <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-350 mb-1">Select a Query</h4>
            <p className="text-xs text-gray-400 dark:text-gray-500 max-w-xs">
              Click on a question card in the left list view to display the response thread.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};
