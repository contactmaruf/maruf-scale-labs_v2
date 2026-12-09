import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X, Send, ArrowRight, RotateCcw, MessageCircle } from 'lucide-react';
import { PageRoute } from '../types';
import { CHAT_QUICK_PROMPTS, getWebsiteChatResponse } from '../data/chatbotKnowledge';
import { useSiteData } from '../context/SiteDataContext';

interface ChatAssistantProps {
  onNavigate: (page: PageRoute, serviceCategory?: string) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  ctaLabel?: string;
  ctaPage?: PageRoute;
  ctaService?: string;
  whatsappNumber?: string;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Welcome to Maruf Scale Labs. Ask any question covered on our website—our services, 5-phase workflow, About & Values, portfolio projects, blog guides, or contact details.',
  ctaLabel: 'Start Your Project',
  ctaPage: 'contact',
};

export const ChatAssistant: React.FC<ChatAssistantProps> = ({ onNavigate }) => {
  const { profile, projects, skills, blogs } = useSiteData();
  const [isOpen, setIsOpen] = useState(false);
  const [isOverDarkSection, setIsOverDarkSection] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let frameId = 0;

    const checkOverDarkSection = () => {
      const btn = launcherRef.current;
      if (!btn) return;

      const btnRect = btn.getBoundingClientRect();
      const centerX = btnRect.left + btnRect.width / 2;
      const centerY = btnRect.top + btnRect.height / 2;

      const darkSurfaces = document.querySelectorAll('footer, section');
      let overlappingDark = false;

      darkSurfaces.forEach((el) => {
        if (overlappingDark) return;
        const isDark =
          el.tagName.toLowerCase() === 'footer' ||
          el.classList.contains('bg-[#171717]');
        if (!isDark) return;

        const rect = el.getBoundingClientRect();
        if (
          centerY >= rect.top &&
          centerY <= rect.bottom &&
          centerX >= rect.left &&
          centerX <= rect.right
        ) {
          overlappingDark = true;
        }
      });

      setIsOverDarkSection((prev) =>
        prev === overlappingDark ? prev : overlappingDark
      );
    };

    const scheduleCheck = () => {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(checkOverDarkSection);
    };

    checkOverDarkSection();
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });
    window.addEventListener('hashchange', scheduleCheck);

    const observer = new MutationObserver(scheduleCheck);
    const mainEl = document.querySelector('main');
    if (mainEl) {
      observer.observe(mainEl, { childList: true, subtree: true });
    }

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
      window.removeEventListener('hashchange', scheduleCheck);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isOpen, messages]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const sendMessage = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    const timestamp = Date.now();
    const userMsg: ChatMessage = {
      id: `user-${timestamp}`,
      role: 'user',
      content: trimmed,
    };

    const result = getWebsiteChatResponse(trimmed, { profile, projects, skills, blogs });
    const assistantMsg: ChatMessage = {
      id: `assistant-${timestamp + 1}`,
      role: 'assistant',
      content: result.reply,
      ctaLabel: result.ctaLabel,
      ctaPage: result.ctaPage,
      ctaService: result.ctaService,
      whatsappNumber: result.whatsappNumber,
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleCtaAction = (page: PageRoute, service?: string) => {
    setIsOpen(false);
    onNavigate(page, service || undefined);
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setInput('');
  };

  const content = (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] sm:bottom-6 sm:right-6 z-[60] flex flex-col items-end pointer-events-auto">
      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Maruf Scale Labs Website Assistant"
            className="mb-3 w-[calc(100vw-2rem)] sm:w-[390px] md:w-[400px] max-h-[min(78vh,calc(100dvh-6.5rem))] bg-white border border-[#E7E7E7] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-[#F8F9FB] border-b border-[#E7E7E7] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#171717] flex items-center justify-center shrink-0">
                  <span className="w-2.5 h-2.5 bg-[#E50914] rounded-xs transform rotate-45"></span>
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-[#171717] truncate">
                    Maruf Scale Labs
                  </h2>
                  <p className="text-[11px] text-[#626262] truncate">
                    Website Q&amp;A Assistant
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleCtaAction('contact')}
                  className="btn-brand-primary px-2.5 py-1.5 bg-[#E50914] hover:bg-[#C6000D] text-white text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer"
                >
                  Let&apos;s Talk
                </button>
                <button
                  onClick={handleReset}
                  className="p-1.5 rounded-lg text-[#626262] hover:text-[#171717] hover:bg-gray-200/70 transition-colors cursor-pointer"
                  aria-label="Reset conversation"
                  title="Reset conversation"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-[#626262] hover:text-[#171717] hover:bg-gray-200/70 transition-colors cursor-pointer"
                  aria-label="Close assistant"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#171717] text-white rounded-br-sm'
                        : 'bg-[#F8F9FB] border border-[#E7E7E7] text-[#171717] rounded-bl-sm'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.content}</p>

                    {/* Contextual CTA & WhatsApp Buttons inside assistant message */}
                    {msg.role === 'assistant' && ((msg.ctaLabel && msg.ctaPage) || msg.whatsappNumber) && (
                      <div className="mt-3 pt-2.5 border-t border-[#E7E7E7] space-y-2">
                        {msg.whatsappNumber && (
                          <a
                            href={`https://wa.me/${msg.whatsappNumber.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-brand-secondary group w-full px-3.5 py-2 bg-white border border-[#E7E7E7] text-[#171717] text-xs font-bold rounded-lg inline-flex items-center justify-between gap-2"
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <MessageCircle className="w-3.5 h-3.5 text-[#E50914] shrink-0" />
                              <span>WhatsApp: {msg.whatsappNumber}</span>
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                          </a>
                        )}
                        {msg.ctaLabel && msg.ctaPage && (
                          <button
                            onClick={() => handleCtaAction(msg.ctaPage!, msg.ctaService)}
                            className="btn-brand-primary group w-full px-3.5 py-2 bg-[#E50914] hover:bg-[#C6000D] text-white text-xs font-bold rounded-lg inline-flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span>{msg.ctaLabel}</span>
                            <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

            {/* Quick Prompt Suggestions */}
            {messages.length === 1 && (
              <div className="space-y-2 pt-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#626262]">
                  Common Website Questions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {CHAT_QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => sendMessage(prompt)}
                      className="text-left text-xs px-3 py-1.5 rounded-lg bg-white border border-[#E7E7E7] hover:border-[#E50914] hover:text-[#E50914] text-[#171717] transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-[#F8F9FB] border-t border-[#E7E7E7] flex items-center gap-2 shrink-0"
          >
            <label htmlFor="chat-assistant-input" className="sr-only">
              Ask about our website content
            </label>
            <input
              ref={inputRef}
              id="chat-assistant-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about services, workflow, portfolio..."
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-[#E7E7E7] bg-white text-sm text-[#171717] placeholder:text-[#626262] focus:outline-none focus:ring-2 focus:ring-[#E50914] min-h-[42px]"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
              className="btn-brand-primary p-2.5 rounded-xl bg-[#E50914] hover:bg-[#C6000D] disabled:bg-gray-300 text-white cursor-pointer shrink-0 min-h-[42px] min-w-[42px] flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Logo-Only Launcher / CTA Button (No Text, Adaptive Contrast Over Dark Sections) */}
      <motion.button
        ref={launcherRef}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close website assistant' : 'Open Maruf Scale Labs assistant'}
        title={isOpen ? 'Close assistant' : 'Maruf Scale Labs Assistant'}
        className={`w-14 h-14 rounded-full hover:bg-[#E50914] transition-colors duration-200 flex items-center justify-center cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914] focus-visible:ring-offset-2 ${
          isOverDarkSection
            ? 'bg-white text-[#171717] border border-[#E7E7E7] shadow-[0_8px_28px_rgba(0,0,0,0.45)] hover:border-[#E50914]'
            : 'bg-[#171717] text-white border border-white/15 shadow-lg hover:shadow-xl'
        }`}
      >
        {isOpen ? (
          <X
            className={`w-5 h-5 transition-colors ${
              isOverDarkSection ? 'text-[#171717] group-hover:text-white' : 'text-white'
            }`}
          />
        ) : (
          <svg
            viewBox="0 0 32 32"
            className="w-7 h-7"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect
              x="4"
              y="4"
              width="24"
              height="24"
              rx="6"
              stroke="currentColor"
              strokeWidth="2"
              className={
                isOverDarkSection
                  ? 'text-[#171717]/25 group-hover:text-white/30 transition-colors'
                  : 'text-white/20 group-hover:text-white/30 transition-colors'
              }
            />
            <rect
              x="16"
              y="8.5"
              width="10.6"
              height="10.6"
              rx="2"
              transform="rotate(45 16 8.5)"
              className="fill-[#E50914] group-hover:fill-white transition-colors"
            />
          </svg>
        )}
      </motion.button>
    </div>
  );

  if (typeof document === 'undefined') {
    return content;
  }

  return createPortal(content, document.body);
};
