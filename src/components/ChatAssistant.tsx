import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X, Send, ArrowRight, RotateCcw, MessageCircle } from 'lucide-react';
import { PageRoute } from '../types';
import { CHAT_QUICK_PROMPTS, getWebsiteChatResponse } from '../data/chatbotKnowledge';
import { useSiteData } from '../context/SiteDataContext';
import { Link } from './Link';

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
  serviceSlug?: string;
  whatsappNumber?: string;
}

interface Point {
  x: number;
  y: number;
}

interface PositionRatio {
  rx: number;
  ry: number;
}

const LAUNCHER_SIZE = 56;
const DRAG_THRESHOLD_PX = 6;
const POSITION_STORAGE_KEY = 'msl_chat_launcher_ratio_v1';

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Welcome to Maruf Scale Labs. Ask about any of our 6 services and packaged pricing—AI Automation, Meta/Google/ChatGPT Ads & GA4 Tracking, Video Production, Web Development, SaaS Management Systems, Brand Design—plus our workflow, portfolio, or contact details.',
  ctaLabel: 'Start Your Project',
  ctaPage: 'contact',
};

const WhatsAppGlyph: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 32 32"
    className={`fill-current pointer-events-none ${className}`}
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path d="M16.002 3.2c-7.058 0-12.8 5.742-12.8 12.8 0 2.256.592 4.456 1.712 6.394L3.1 28.8l6.578-1.724a12.74 12.74 0 0 0 6.324 1.676h.006c7.056 0 12.796-5.742 12.796-12.8 0-3.42-1.33-6.634-3.748-9.052A12.71 12.71 0 0 0 16.002 3.2Zm7.446 18.18c-.314.888-1.834 1.694-2.55 1.798-.65.096-1.474.136-2.378-.152-.548-.174-1.252-.406-2.154-.796-3.788-1.636-6.262-5.444-6.45-5.694-.188-.25-1.54-2.05-1.54-3.91 0-1.86.974-2.774 1.32-3.152.346-.378.754-.472 1.006-.472.25 0 .502.002.722.012.232.012.542-.088.848.648.314.756 1.068 2.612 1.162 2.8.094.19.156.41.032.66-.126.25-.188.406-.376.626-.188.22-.396.492-.566.66-.188.188-.384.392-.166.77.22.378.976 1.61 2.094 2.608 1.438 1.282 2.65 1.68 3.028 1.868.378.19.598.158.818-.094.22-.25.944-1.102 1.196-1.48.25-.378.502-.314.848-.188.346.126 2.2.1038 2.576 1.226.378.188.628.282.722.44.094.156.094.912-.22 1.8Z" />
  </svg>
);

function getSafeViewport(): { width: number; height: number } {
  if (typeof window === 'undefined') {
    return { width: 1280, height: 800 };
  }
  return {
    width: document.documentElement.clientWidth || window.innerWidth,
    height: window.innerHeight,
  };
}

function getBounds(vw: number, vh: number) {
  const minMargin = vw < 640 ? 12 : 16;
  const maxX = Math.max(minMargin, vw - LAUNCHER_SIZE - minMargin);
  const maxY = Math.max(minMargin, vh - LAUNCHER_SIZE - minMargin);
  return { minMargin, maxX, maxY };
}

function clampPosition(pos: Point, vw: number, vh: number): Point {
  const { minMargin, maxX, maxY } = getBounds(vw, vh);
  return {
    x: Math.round(Math.min(Math.max(pos.x, minMargin), maxX)),
    y: Math.round(Math.min(Math.max(pos.y, minMargin), maxY)),
  };
}

function getDefaultPosition(vw: number, vh: number): Point {
  const edgePad = vw < 640 ? 16 : 24;
  return clampPosition(
    {
      x: vw - LAUNCHER_SIZE - edgePad,
      y: vh - LAUNCHER_SIZE - edgePad,
    },
    vw,
    vh
  );
}

function ratioToPosition(ratio: PositionRatio, vw: number, vh: number): Point {
  const { minMargin, maxX, maxY } = getBounds(vw, vh);
  const availW = Math.max(0, maxX - minMargin);
  const availH = Math.max(0, maxY - minMargin);
  return clampPosition(
    {
      x: minMargin + ratio.rx * availW,
      y: minMargin + ratio.ry * availH,
    },
    vw,
    vh
  );
}

function positionToRatio(pos: Point, vw: number, vh: number): PositionRatio {
  const { minMargin, maxX, maxY } = getBounds(vw, vh);
  const availW = Math.max(1, maxX - minMargin);
  const availH = Math.max(1, maxY - minMargin);
  return {
    rx: Math.min(1, Math.max(0, (pos.x - minMargin) / availW)),
    ry: Math.min(1, Math.max(0, (pos.y - minMargin) / availH)),
  };
}

function loadSavedRatio(): PositionRatio | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(POSITION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PositionRatio>;
    if (
      typeof parsed?.rx === 'number' &&
      typeof parsed?.ry === 'number' &&
      Number.isFinite(parsed.rx) &&
      Number.isFinite(parsed.ry)
    ) {
      return {
        rx: Math.min(1, Math.max(0, parsed.rx)),
        ry: Math.min(1, Math.max(0, parsed.ry)),
      };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function persistRatio(ratio: PositionRatio): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(POSITION_STORAGE_KEY, JSON.stringify(ratio));
  } catch {
    // ignore storage errors
  }
}

export const ChatAssistant: React.FC<ChatAssistantProps> = () => {
  const { profile, projects, skills, blogs, pagesContent } = useSiteData();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isOverDarkSection, setIsOverDarkSection] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');

  const [viewport, setViewport] = useState<{ width: number; height: number }>(() =>
    getSafeViewport()
  );
  const [savedRatio, setSavedRatio] = useState<PositionRatio | null>(() => loadSavedRatio());
  const [dragPos, setDragPos] = useState<Point | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const didDragRef = useRef(false);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const resetDragFlagTimerRef = useRef<number | null>(null);

  const rawPhone = (profile.phone || '+8801612750504').trim();
  const phoneDigits = rawPhone.replace(/[^0-9]/g, '');
  const whatsappUrl = phoneDigits
    ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(
        `Hello ${profile.brandName || 'Maruf Scale Labs'}, I would like to discuss a project.`
      )}`
    : '';

  const launcherPos: Point = dragPos
    ? clampPosition(dragPos, viewport.width, viewport.height)
    : savedRatio
    ? ratioToPosition(savedRatio, viewport.width, viewport.height)
    : getDefaultPosition(viewport.width, viewport.height);

  const checkOverDarkSection = useCallback(() => {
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
  }, []);

  // Track viewport size & orientation across desktop, tablet, and mobile
  useEffect(() => {
    const updateViewport = () => {
      setViewport(getSafeViewport());
    };

    updateViewport();
    window.addEventListener('resize', updateViewport, { passive: true });
    window.addEventListener('orientationchange', updateViewport);

    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('resize', updateViewport);
    }

    return () => {
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
      if (vv) {
        vv.removeEventListener('resize', updateViewport);
      }
    };
  }, []);

  // Keep adaptive dark-section contrast updated on scroll, route changes, and dragging
  useEffect(() => {
    let frameId = 0;

    const scheduleCheck = () => {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(checkOverDarkSection);
    };

    scheduleCheck();
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });
    window.addEventListener('popstate', scheduleCheck);

    const observer = new MutationObserver(scheduleCheck);
    const mainEl = document.querySelector('main');
    if (mainEl) {
      observer.observe(mainEl, { childList: true, subtree: true });
    }

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
      window.removeEventListener('popstate', scheduleCheck);
      observer.disconnect();
    };
  }, [checkOverDarkSection, launcherPos.x, launcherPos.y]);

  // Clean up any active pointer listeners on unmount
  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      if (resetDragFlagTimerRef.current) {
        window.clearTimeout(resetDragFlagTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isChatOpen, messages]);

  useEffect(() => {
    if (!isChatOpen && !isMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isMenuOpen) {
          setIsMenuOpen(false);
        } else if (isChatOpen) {
          setIsChatOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isChatOpen, isMenuOpen]);

  const handleLauncherPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    dragCleanupRef.current?.();
    if (resetDragFlagTimerRef.current) {
      window.clearTimeout(resetDragFlagTimerRef.current);
      resetDragFlagTimerRef.current = null;
    }

    const pointerId = e.pointerId;
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const originPos = launcherPos;
    let moved = false;
    let latestPos = originPos;

    didDragRef.current = false;

    try {
      e.currentTarget.setPointerCapture(pointerId);
    } catch {
      // pointer capture optional
    }

    const onPointerMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointerId) return;

      const dx = moveEvent.clientX - startClientX;
      const dy = moveEvent.clientY - startClientY;

      if (!moved && Math.hypot(dx, dy) > DRAG_THRESHOLD_PX) {
        moved = true;
        didDragRef.current = true;
        setIsDragging(true);
      }

      if (moved) {
        const vp = getSafeViewport();
        latestPos = clampPosition(
          { x: originPos.x + dx, y: originPos.y + dy },
          vp.width,
          vp.height
        );
        setDragPos(latestPos);
      }
    };

    const finishDrag = (endEvent: PointerEvent) => {
      if (endEvent.pointerId !== pointerId) return;
      cleanup();
      setIsDragging(false);

      if (moved) {
        const vp = getSafeViewport();
        const finalPos = clampPosition(latestPos, vp.width, vp.height);
        const nextRatio = positionToRatio(finalPos, vp.width, vp.height);
        setSavedRatio(nextRatio);
        persistRatio(nextRatio);
        setDragPos(null);

        resetDragFlagTimerRef.current = window.setTimeout(() => {
          didDragRef.current = false;
          resetDragFlagTimerRef.current = null;
        }, 120);
      } else {
        setDragPos(null);
      }
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
      dragCleanupRef.current = null;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    dragCleanupRef.current = cleanup;
  };

  const handleLauncherClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (didDragRef.current) {
      e.preventDefault();
      didDragRef.current = false;
      return;
    }

    if (isChatOpen && !isMenuOpen) {
      setIsChatOpen(false);
      return;
    }

    setIsMenuOpen((prev) => !prev);
  };

  const handleOpenChatbotFromMenu = () => {
    setIsMenuOpen(false);
    setIsChatOpen(true);
  };

  const sendMessage = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    const timestamp = Date.now();
    const userMsg: ChatMessage = {
      id: `user-${timestamp}`,
      role: 'user',
      content: trimmed,
    };

    const result = getWebsiteChatResponse(trimmed, {
      profile,
      projects,
      skills,
      blogs,
      pagesContent,
    });
    const assistantMsg: ChatMessage = {
      id: `assistant-${timestamp + 1}`,
      role: 'assistant',
      content: result.reply,
      ctaLabel: result.ctaLabel,
      ctaPage: result.ctaPage,
      ctaService: result.ctaService,
      serviceSlug: result.serviceSlug,
      whatsappNumber: result.whatsappNumber,
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setInput('');
  };

  // Compute responsive anchor coordinates shared by both the 2-option popup and the Chatbot window
  const isMobile = viewport.width < 640;
  const panelMargin = isMobile ? 12 : 20;
  const panelGap = 12;
  const launcherCenterX = launcherPos.x + LAUNCHER_SIZE / 2;

  const spaceAbove = launcherPos.y - panelMargin - panelGap;
  const spaceBelow = viewport.height - (launcherPos.y + LAUNCHER_SIZE) - panelMargin - panelGap;
  const placeAbove = spaceAbove >= spaceBelow || (!isMobile && spaceAbove >= 380);
  const availableVertical = Math.round(placeAbove ? spaceAbove : spaceBelow);

  // Full Chatbot panel dimensions
  const chatWidth = isMobile
    ? Math.max(260, viewport.width - panelMargin * 2)
    : Math.min(400, viewport.width - panelMargin * 2);
  const rawChatLeft = isMobile
    ? (viewport.width - chatWidth) / 2
    : launcherCenterX >= viewport.width / 2
    ? launcherPos.x + LAUNCHER_SIZE - chatWidth
    : launcherPos.x;
  const chatLeft = Math.round(
    Math.min(
      Math.max(rawChatLeft, panelMargin),
      Math.max(panelMargin, viewport.width - chatWidth - panelMargin)
    )
  );

  const maxAllowedChatHeight = isMobile
    ? Math.round(viewport.height * 0.74)
    : Math.min(560, Math.round(viewport.height * 0.78));
  const useFullHeightSheet = availableVertical < 220;
  const chatMaxHeight = useFullHeightSheet
    ? Math.max(200, viewport.height - panelMargin * 2)
    : Math.min(maxAllowedChatHeight, availableVertical);

  const chatPositionStyle: React.CSSProperties = useFullHeightSheet
    ? {
        left: `${chatLeft}px`,
        top: `${panelMargin}px`,
        width: `${chatWidth}px`,
        maxHeight: `${chatMaxHeight}px`,
      }
    : placeAbove
    ? {
        left: `${chatLeft}px`,
        bottom: `${Math.round(viewport.height - launcherPos.y + panelGap)}px`,
        width: `${chatWidth}px`,
        maxHeight: `${chatMaxHeight}px`,
      }
    : {
        left: `${chatLeft}px`,
        top: `${Math.round(launcherPos.y + LAUNCHER_SIZE + panelGap)}px`,
        width: `${chatWidth}px`,
        maxHeight: `${chatMaxHeight}px`,
      };

  // Compact 2-Option Popup Menu dimensions anchored to the movable icon
  const menuWidth = Math.min(288, viewport.width - panelMargin * 2);
  const rawMenuLeft =
    launcherCenterX >= viewport.width / 2
      ? launcherPos.x + LAUNCHER_SIZE - menuWidth
      : launcherPos.x;
  const menuLeft = Math.round(
    Math.min(
      Math.max(rawMenuLeft, panelMargin),
      Math.max(panelMargin, viewport.width - menuWidth - panelMargin)
    )
  );
  const menuPlaceAbove = spaceAbove >= spaceBelow || spaceAbove >= 200;
  const menuPositionStyle: React.CSSProperties = menuPlaceAbove
    ? {
        left: `${menuLeft}px`,
        bottom: `${Math.round(viewport.height - launcherPos.y + panelGap)}px`,
        width: `${menuWidth}px`,
      }
    : {
        left: `${menuLeft}px`,
        top: `${Math.round(launcherPos.y + LAUNCHER_SIZE + panelGap)}px`,
        width: `${menuWidth}px`,
      };

  const anyOverlayOpen = isMenuOpen || isChatOpen;

  const content = (
    <>
      {/* 2-Option Quick Launcher Popup (Chatbot + WhatsApp) */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: menuPlaceAbove ? 10 : -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: menuPlaceAbove ? 8 : -8, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            style={menuPositionStyle}
            role="dialog"
            aria-label="Connect options"
            className="fixed z-[61] bg-white border border-[#E7E7E7] rounded-2xl shadow-2xl overflow-hidden pointer-events-auto"
          >
            <div className="px-4 py-2.5 bg-[#F8F9FB] border-b border-[#E7E7E7] flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#626262]">
                Choose an Option
              </span>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="p-1 rounded-md text-[#626262] hover:text-[#171717] hover:bg-gray-200/70 transition-colors cursor-pointer"
                aria-label="Close options"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-2.5 space-y-2">
              <button
                type="button"
                onClick={handleOpenChatbotFromMenu}
                className="group w-full p-3 rounded-xl border border-[#E7E7E7] bg-white hover:border-[#E50914] hover:bg-[#F8F9FB] transition-all flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-[#171717] text-white flex items-center justify-center shrink-0">
                    <MessageCircle className="w-4.5 h-4.5 text-[#E50914]" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#171717] leading-tight">
                      Website Chatbot
                    </p>
                    <p className="text-xs text-[#626262] truncate mt-0.5">
                      Ask services, pricing &amp; workflow
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#626262] group-hover:text-[#E50914] group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-full p-3 rounded-xl border border-[#E7E7E7] bg-white hover:border-[#25D366] hover:bg-[#F8F9FB] transition-all flex items-center justify-between gap-3 text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0">
                      <WhatsAppGlyph className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#171717] leading-tight">
                        WhatsApp Direct
                      </p>
                      <p className="text-xs text-[#626262] font-mono truncate mt-0.5">
                        {rawPhone}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#626262] group-hover:text-[#1EBE5D] group-hover:translate-x-0.5 transition-all shrink-0" />
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Website Chatbot Window */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.section
            initial={{ opacity: 0, y: placeAbove ? 14 : -14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: placeAbove ? 12 : -12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={chatPositionStyle}
            aria-label="Maruf Scale Labs Website Assistant"
            className="fixed z-[60] bg-white border border-[#E7E7E7] rounded-2xl shadow-2xl flex flex-col overflow-hidden pointer-events-auto"
          >
            {/* Header — includes direct WhatsApp shortcut so both channels can be used together */}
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
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Message on WhatsApp (${rawPhone})`}
                    aria-label={`Message on WhatsApp (${rawPhone})`}
                    className="px-2.5 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <WhatsAppGlyph className="w-3.5 h-3.5 shrink-0" />
                    <span>WhatsApp</span>
                  </a>
                )}
                <button
                  onClick={handleReset}
                  className="p-1.5 rounded-lg text-[#626262] hover:text-[#171717] hover:bg-gray-200/70 transition-colors cursor-pointer"
                  aria-label="Reset conversation"
                  title="Reset conversation"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsChatOpen(false)}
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
                    {msg.role === 'assistant' && ((msg.ctaLabel && msg.ctaPage) || msg.serviceSlug || msg.whatsappNumber) && (
                      <div className="mt-3 pt-2.5 border-t border-[#E7E7E7] space-y-2">
                        {msg.serviceSlug && (
                          <Link
                            to={`/services/${msg.serviceSlug}`}
                            onClick={() => setIsChatOpen(false)}
                            className="btn-brand-secondary group w-full px-3.5 py-2 bg-white border border-[#E7E7E7] hover:border-[#E50914] text-[#171717] text-xs font-bold rounded-lg inline-flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span>View Dedicated Service Page</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#E50914] shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                          </Link>
                        )}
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
                          <Link
                            to={
                              msg.ctaPage === 'home'
                                ? '/'
                                : msg.ctaPage === 'services' && msg.ctaService
                                ? `/services/${msg.ctaService}`
                                : `/${msg.ctaPage}`
                            }
                            contactService={msg.ctaPage === 'contact' ? msg.ctaService : undefined}
                            onClick={() => setIsChatOpen(false)}
                            className="btn-brand-primary group w-full px-3.5 py-2 bg-[#E50914] hover:bg-[#C6000D] text-white text-xs font-bold rounded-lg inline-flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span>{msg.ctaLabel}</span>
                            <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                          </Link>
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

      {/* Single Movable Unified Launcher (Opens Chatbot & WhatsApp Options — Desktop, Tablet & Mobile) */}
      <div
        style={{
          transform: `translate3d(${launcherPos.x}px, ${launcherPos.y}px, 0)`,
        }}
        className="fixed top-0 left-0 z-[62] touch-none select-none pointer-events-auto will-change-transform"
      >
        <motion.button
          ref={launcherRef}
          whileHover={isDragging ? undefined : { scale: 1.07 }}
          whileTap={isDragging ? undefined : { scale: 0.94 }}
          onPointerDown={handleLauncherPointerDown}
          onClick={handleLauncherClick}
          aria-expanded={anyOverlayOpen}
          aria-label={
            anyOverlayOpen
              ? 'Close assistant or menu (drag to move)'
              : 'Open Website Chatbot & WhatsApp options (drag to move)'
          }
          title={
            anyOverlayOpen
              ? 'Close • Drag to move'
              : 'Chatbot & WhatsApp • Drag to move'
          }
          className={`relative w-14 h-14 rounded-full hover:bg-[#E50914] transition-colors duration-200 flex items-center justify-center touch-none select-none group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914] focus-visible:ring-offset-2 ${
            isDragging ? 'cursor-grabbing scale-105 shadow-2xl' : 'cursor-grab'
          } ${
            isOverDarkSection
              ? 'bg-white text-[#171717] border border-[#E7E7E7] shadow-[0_8px_28px_rgba(0,0,0,0.45)] hover:border-[#E50914]'
              : 'bg-[#171717] text-white border border-white/15 shadow-lg hover:shadow-xl'
          }`}
        >
          {anyOverlayOpen ? (
            <X
              className={`w-5 h-5 transition-colors ${
                isOverDarkSection ? 'text-[#171717] group-hover:text-white' : 'text-white'
              }`}
            />
          ) : (
            <>
              <svg
                viewBox="0 0 32 32"
                className="w-7 h-7 pointer-events-none"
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
              {whatsappUrl && (
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#25D366] border-2 border-white flex items-center justify-center shadow-xs pointer-events-none"
                >
                  <WhatsAppGlyph className="w-2.5 h-2.5 text-white" />
                </span>
              )}
            </>
          )}
        </motion.button>
      </div>
    </>
  );

  if (typeof document === 'undefined') {
    return content;
  }

  return createPortal(content, document.body);
};
