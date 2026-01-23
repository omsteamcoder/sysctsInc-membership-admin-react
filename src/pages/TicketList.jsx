import React, { useState, useEffect } from "react";
import { ticketsApi } from "../lib/api-client";
import {
  Search, Filter, Loader2, MessageSquare,
  ChevronDown, ChevronUp, Send, Plus, Hash
} from "lucide-react";

export function TicketList() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [expandedTicket, setExpandedTicket] = useState(null);
  const [comments, setComments] = useState({});
  const [commentLoading, setCommentLoading] = useState({});
  const [newCommentText, setNewCommentText] = useState("");

  useEffect(() => { fetchInitialData(); }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const data = await ticketsApi.getAll();
      setTickets(data);
    } catch (err) {
      setError("Failed to sync support queue");
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = async (ticketId) => {
    if (expandedTicket === ticketId) {
      setExpandedTicket(null);
      return;
    }
    setExpandedTicket(ticketId);
    
    if (!comments[ticketId]) {
      try {
        setCommentLoading(prev => ({ ...prev, [ticketId]: true }));
        const res = await ticketsApi.getComments(ticketId);
        setComments(prev => ({ ...prev, [ticketId]: res }));
      } catch (err) {
        console.error("Comment fetch failed", err);
      } finally {
        setCommentLoading(prev => ({ ...prev, [ticketId]: false }));
      }
    }
  };

  const handleAddComment = async (ticketId) => {
    if (!newCommentText.trim()) return;
    try {
      setCommentLoading(prev => ({ ...prev, [ticketId]: true }));
      await ticketsApi.addComment(ticketId, newCommentText);
      const updatedComments = await ticketsApi.getComments(ticketId);
      setComments(prev => ({ ...prev, [ticketId]: updatedComments }));
      setNewCommentText("");
    } catch (err) {
      alert("Failed to post comment");
    } finally {
      setCommentLoading(prev => ({ ...prev, [ticketId]: false }));
    }
  };

  const filteredTickets = tickets.filter(t => 
    (t.subject?.toLowerCase().includes(searchTerm.toLowerCase()) || 
     t.id.toString().includes(searchTerm)) &&
    (!statusFilter || t.status === statusFilter)
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Header & Search */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tighter">Support Desk</h1>
          <p className="text-gray-500 font-medium">Resolving {tickets.length} active queries</p>
        </div>
        <button onClick={() => window.location.href = '/add-ticket'} className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 active:scale-95 transition-all">
          <Plus size={18} /> New Ticket
        </button>
      </header>

      {/* Modern Filter Bar */}
      <section className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-2 flex flex-col md:flex-row gap-2 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            className="w-full bg-transparent border-none focus:ring-0 pl-12 py-3 text-gray-900 dark:text-white font-medium"
            placeholder="Search by ID or Subject..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 p-1">
          {['OPEN', 'IN_PROGRESS', 'RESOLVED'].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(statusFilter === status ? "" : status)}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                statusFilter === status 
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200 dark:shadow-none' 
                  : 'bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {status.replace('_', ' ')}
            </button>
          ))}
        </div>
      </section>

      {/* Ticket Feed */}
      <main className="space-y-4">
        {filteredTickets.map(ticket => (
          <div key={ticket.id} className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-[2rem] overflow-hidden transition-all shadow-sm">
            {/* Ticket Summary Row */}
            <div 
              onClick={() => toggleExpand(ticket.id)}
              className="p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-4 cursor-pointer hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors"
            >
              <div className="flex items-center gap-4 flex-1">
                <div className={`p-3 rounded-2xl ${
                  ticket.priority === 'HIGH' 
                    ? 'bg-rose-50 dark:bg-rose-500/10 text-rose-500' 
                    : 'bg-blue-50 dark:bg-blue-500/10 text-blue-500'
                }`}>
                  <Hash size={20} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-gray-900 dark:text-white truncate">{ticket.subject}</h3>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[10px] font-black text-gray-400 uppercase">#{ticket.id}</span>
                    <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded-md">
                      {ticket.category}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-6">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold text-gray-600 dark:text-gray-300">{new Date(ticket.created_at).toLocaleDateString()}</p>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Received</p>
                </div>
                <div className={`px-4 py-1.5 rounded-xl text-[10px] font-black tracking-widest border ${
                  ticket.status === 'OPEN' 
                    ? 'border-emerald-100 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/5' 
                    : 'border-amber-100 dark:border-amber-500/20 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/5'
                }`}>
                  {ticket.status}
                </div>
                {expandedTicket === ticket.id ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
              </div>
            </div>

            {/* Expanded Conversation Area */}
            {expandedTicket === ticket.id && (
              <div className="border-t border-gray-100 dark:border-gray-800 bg-gray-50/30 dark:bg-gray-950/50 p-6 space-y-6">
                <div className="bg-white dark:bg-gray-800/40 rounded-2xl p-4 border border-gray-100 dark:border-transparent">
                  <p className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase mb-2">Original Issue</p>
                  <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">{ticket.description}</p>
                </div>

                {/* Chat History */}
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase flex items-center gap-2">
                    <MessageSquare size={14} /> Interaction History
                  </h4>
                  
                  {commentLoading[ticket.id] ? (
                    <div className="flex justify-center py-4"><Loader2 className="animate-spin text-indigo-500" /></div>
                  ) : (
                    <div className="space-y-3">
                      {comments[ticket.id]?.map(c => (
                        <div key={c.id} className={`flex ${c.user_id === ticket.user_id ? 'justify-start' : 'justify-end'}`}>
                          <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm font-medium shadow-sm ${
                            c.user_id === ticket.user_id 
                            ? 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-bl-none border border-gray-100 dark:border-transparent' 
                            : 'bg-indigo-600 text-white rounded-br-none'
                          }`}>
                            {c.comment}
                            <div className={`text-[9px] mt-1 font-bold ${c.user_id === ticket.user_id ? 'text-gray-400' : 'text-indigo-200'}`}>
                              {new Date(c.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Reply Input */}
                <div className="relative mt-4">
                  <textarea 
                    className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 pr-16 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 min-h-[100px] outline-none"
                    placeholder="Type your response..."
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                  />
                  <button 
                    disabled={!newCommentText.trim() || commentLoading[ticket.id]}
                    onClick={() => handleAddComment(ticket.id)}
                    className="absolute bottom-4 right-4 p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 disabled:opacity-50 transition-all shadow-lg shadow-indigo-200 dark:shadow-none"
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </main>
    </div>
  );
}