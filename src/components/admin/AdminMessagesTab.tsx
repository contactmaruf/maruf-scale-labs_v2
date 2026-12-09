import React, { useState, useMemo, useRef } from 'react';
import { ArrowLeft, Mail, MailOpen, Trash2, Search, RefreshCw } from 'lucide-react';
import { ContactMessage } from '../../types';
import { siteApi } from '../../services/siteApi';

interface AdminMessagesTabProps {
  messages: ContactMessage[];
  token: string;
  onUpdated: React.Dispatch<React.SetStateAction<ContactMessage[]>>;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export const AdminMessagesTab: React.FC<AdminMessagesTabProps> = ({
  messages,
  token,
  onUpdated,
  onRefresh,
  onNotify,
}) => {
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const markingIdsRef = useRef<Set<string>>(new Set());

  const filteredMessages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      if (filter === 'unread' && m.read) return false;
      if (filter === 'read' && !m.read) return false;
      if (!q) return true;
      return (
        m.fullName.toLowerCase().includes(q) ||
        m.workEmail.toLowerCase().includes(q) ||
        m.service.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
      );
    });
  }, [messages, filter, search]);

  const unreadCount = messages.filter((m) => !m.read).length;

  const handleSelectMessage = async (msg: ContactMessage) => {
    setSelectedId(msg.id);
    if (msg.read || markingIdsRef.current.has(msg.id)) return;

    markingIdsRef.current.add(msg.id);
    // Optimistically mark as read immediately when opened
    onUpdated((prev) => prev.map((m) => (m.id === msg.id ? { ...m, read: true } : m)));

    try {
      const updated = await siteApi.setMessageRead(msg.id, true, token);
      onUpdated((prev) => prev.map((m) => (m.id === msg.id ? updated : m)));
    } catch (err) {
      // Revert optimistic read flag if persistence failed
      onUpdated((prev) => prev.map((m) => (m.id === msg.id ? { ...m, read: false } : m)));
      onNotify(
        err instanceof Error ? err.message : 'Failed to mark opened message as read.',
        true
      );
    } finally {
      markingIdsRef.current.delete(msg.id);
    }
  };

  const handleToggleRead = async (msg: ContactMessage) => {
    const nextRead = !msg.read;
    try {
      const updated = await siteApi.setMessageRead(msg.id, nextRead, token);
      onUpdated((prev) => prev.map((m) => (m.id === msg.id ? updated : m)));
      onNotify(nextRead ? 'Marked message as read.' : 'Marked message as unread.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update message.', true);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await siteApi.deleteMessage(id, token);
      onUpdated((prev) => prev.filter((m) => m.id !== id));
      if (selectedId === id) setSelectedId(null);
      setConfirmDeleteId(null);
      onNotify('Message deleted from inbox.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete message.', true);
    }
  };

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  const selectedMessage = messages.find((m) => m.id === selectedId) || null;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-[#E7E7E7] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'unread', 'read'] as const).map((key) => {
            const active = filter === key;
            const label =
              key === 'all'
                ? `All (${messages.length})`
                : key === 'unread'
                ? `Unread (${unreadCount})`
                : `Read (${messages.length - unreadCount})`;
            return (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold tabular-nums cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#171717] text-white'
                    : 'bg-[#F8F9FB] text-[#171717] border border-[#E7E7E7] hover:border-[#E50914]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-3.5 h-3.5 text-[#626262] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sender, email, service..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#E7E7E7] text-xs focus:outline-none focus:ring-2 focus:ring-[#E50914]"
            />
          </div>
          <button
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E7E7E7] bg-white hover:border-[#E50914] text-xs font-semibold text-[#171717] cursor-pointer shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Inbox Split / Table View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div
          className={`${
            selectedMessage ? 'lg:col-span-7' : 'lg:col-span-12'
          } bg-white border border-[#E7E7E7] rounded-xl overflow-hidden`}
        >
          {filteredMessages.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <MailOpen className="w-8 h-8 text-[#626262] mx-auto opacity-60" />
              <p className="text-sm font-bold text-[#171717]">No messages found</p>
              <p className="text-xs text-[#626262]">
                {messages.length === 0
                  ? 'Contact form submissions from the public website will appear here automatically.'
                  : 'Try adjusting your read filter or search query.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F9FB] border-b border-[#E7E7E7] text-[11px] font-bold uppercase tracking-wider text-[#626262]">
                    <th className="py-3 px-4">Sender</th>
                    <th className="py-3 px-4">Subject / Message</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E7E7] text-xs">
                  {filteredMessages.map((msg) => {
                    const isSelected = selectedId === msg.id;
                    return (
                      <tr
                        key={msg.id}
                        onClick={() => handleSelectMessage(msg)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-red-50/40'
                            : !msg.read
                            ? 'bg-white hover:bg-[#F8F9FB]'
                            : 'bg-[#F8F9FB]/50 hover:bg-[#F8F9FB]'
                        }`}
                      >
                        <td className="py-3 px-4 align-top">
                          <div className="flex items-center gap-2">
                            {!msg.read && (
                              <span className="w-2 h-2 rounded-full bg-[#E50914] shrink-0" />
                            )}
                            <span className={!msg.read ? 'font-bold text-[#171717]' : 'font-medium text-[#171717]'}>
                              {msg.fullName}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-[#626262] mt-0.5">
                            {msg.workEmail}
                          </div>
                        </td>

                        <td className="py-3 px-4 align-top max-w-md">
                          <div className="font-semibold text-[#171717]">
                            {[msg.service, msg.budget].filter(Boolean).join(' • ') || 'Project Inquiry'}
                          </div>
                          <p className="text-[#626262] line-clamp-1 mt-0.5">{msg.message}</p>
                        </td>

                        <td className="py-3 px-4 align-top font-mono text-[11px] text-[#626262] tabular-nums whitespace-nowrap">
                          {new Date(msg.submittedAt).toLocaleString()}
                        </td>

                        <td
                          className="py-3 px-4 align-top text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {confirmDeleteId === msg.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => handleDelete(msg.id)}
                                className="px-2 py-1 rounded bg-[#DC2626] text-white font-bold cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 rounded border border-[#E7E7E7] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => handleToggleRead(msg)}
                                className="p-1.5 rounded-lg border border-[#E7E7E7] text-[#171717] hover:border-[#E50914] hover:text-[#E50914] cursor-pointer"
                                title={msg.read ? 'Mark as Unread' : 'Mark as Read'}
                              >
                                {msg.read ? <Mail className="w-3.5 h-3.5" /> : <MailOpen className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(msg.id)}
                                className="p-1.5 rounded-lg border border-[#E7E7E7] text-[#626262] hover:border-[#DC2626] hover:text-[#DC2626] cursor-pointer"
                                title="Delete Message"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Message Inspector */}
        {selectedMessage && (
          <div className="lg:col-span-5 bg-white border border-[#E7E7E7] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-2">
              <button
                onClick={() => setSelectedId(null)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#E7E7E7] bg-[#F8F9FB] hover:border-[#E50914] text-xs font-bold text-[#171717] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Inbox</span>
              </button>
            </div>
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E7E7E7]">
              <div>
                <span className="text-[11px] font-mono text-[#E50914] font-bold">
                  {selectedMessage.referenceId}
                </span>
                <h3 className="text-base font-bold text-[#171717] mt-0.5">
                  {selectedMessage.fullName}
                </h3>
                <p className="text-xs font-mono text-[#626262]">{selectedMessage.workEmail}</p>
              </div>
              <button
                onClick={() => handleToggleRead(selectedMessage)}
                className="px-3 py-1.5 rounded-lg border border-[#E7E7E7] hover:border-[#E50914] text-xs font-semibold text-[#171717] cursor-pointer"
              >
                {selectedMessage.read ? 'Mark Unread' : 'Mark Read'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-[#F8F9FB] p-3.5 rounded-lg border border-[#E7E7E7]">
              <div>
                <span className="text-[#626262] block">Service</span>
                <span className="font-semibold text-[#171717]">{selectedMessage.service}</span>
              </div>
              <div>
                <span className="text-[#626262] block">Budget</span>
                <span className="font-semibold text-[#171717]">
                  {selectedMessage.budget || 'Not specified'}
                </span>
              </div>
              <div>
                <span className="text-[#626262] block">Company</span>
                <span className="font-semibold text-[#171717]">
                  {selectedMessage.companyName || 'Not specified'}
                </span>
              </div>
              <div>
                <span className="text-[#626262] block">Submitted</span>
                <span className="font-mono text-[#171717] tabular-nums">
                  {new Date(selectedMessage.submittedAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#626262] block mb-1.5">
                Project Details
              </span>
              <p className="text-sm text-[#171717] whitespace-pre-line leading-relaxed bg-white border border-[#E7E7E7] rounded-lg p-3.5">
                {selectedMessage.message}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#E7E7E7]">
              <a
                href={`mailto:${selectedMessage.workEmail}?subject=${encodeURIComponent(
                  `Re: ${selectedMessage.service} Inquiry (${selectedMessage.referenceId})`
                )}`}
                className="btn-brand-primary px-4 py-2 rounded-lg bg-[#E50914] hover:bg-[#C6000D] text-white text-xs font-bold"
              >
                Reply via Email
              </a>
              <button
                onClick={() => handleDelete(selectedMessage.id)}
                className="text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
              >
                Delete Inquiry
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
