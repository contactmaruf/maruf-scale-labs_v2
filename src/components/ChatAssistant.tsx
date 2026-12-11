import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X, Send, ArrowRight, RotateCcw, MessageCircle } from 'lucide-react';
import { PageRoute } from '../types';
import { CHAT_QUICK_PROMPTS, getWebsiteChatResponse } from '../data/chatbotKnowledge';
import { useSiteData } from '../context/SiteDataContext';
import { useLocation } from '../context/RouterContext';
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
const EDGE_DISMISS_OVERHANG_PX = 12;
const FLICK_DISMISS_VELOCITY_PX = 500;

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

function clampDragPosition(pos: Point, vw: number, vh: number): Point {
  const topMargin = vw < 640 ? 12 : 16;
  const minX = -LAUNCHER_SIZE - 28;
  const maxX = vw + 28;
  const maxY = vh + 28;
  return {
    x: Math.round(Math.min(Math.max(pos.x, minX), maxX)),
    y: Math.round(Math.min(Math.max(pos.y, topMargin), maxY)),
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

export const ChatAssistant: React.FC<ChatAssistantProps> = () => {
  const { profile, projects, skills, blogs, pagesContent } = useSiteData();
  const location = useLocation();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isOverDarkSection, setIsOverDarkSection] = useState(false);
  const [isGreetingMounted, setIsGreetingMounted] = useState(false);
  const [isGreetingVisible, setIsGreetingVisible] = useState(false);
  const [isWidgetDismissed, setIsWidgetDismissed] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');

  const [viewport, setViewport] = useState<{ width: number; height: number }>(() =>
    getSafeViewport()
  );
  // Session-only position & dismissal (no localStorage so page refresh resets cleanly)
  const [savedRatio, setSavedRatio] = useState<PositionRatio | null>(null);
  const [dragPos, setDragPos] = useState<Point | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const didDragRef = useRef(false);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const resetDragFlagTimerRef = useRef<number | null>(null);
  const greetingDismissedRef = useRef(false);
  const greetingUnmountTimerRef = useRef<number | null>(null);

  const rawPhone = (profile.phone || '+8801612750504').trim();
  const phoneDigits = rawPhone.replace(/[^0-9]/g, '');
  const whatsappUrl = phoneDigits
    ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(
        `Hello ${profile.brandName || 'Maruf Scale Labs'}, I would like to discuss a project.`
      )}`
    : '';

  const launcherPos: Point = dragPos
    ? dragPos
    : savedRatio
    ? ratioToPosition(savedRatio, viewport.width, viewport.height)
    : getDefaultPosition(viewport.width, viewport.height);

  const isNearOffScreenDismiss =
    dragPos !== null &&
    (dragPos.x <= -EDGE_DISMISS_OVERHANG_PX ||
      dragPos.x + LAUNCHER_SIZE >= viewport.width + EDGE_DISMISS_OVERHANG_PX ||
      dragPos.y + LAUNCHER_SIZE >= viewport.height + EDGE_DISMISS_OVERHANG_PX);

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

  // Proactive "Need help?" slide-out greeting on every page load, refresh, and route navigation
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isWidgetDismissed || location.pathname.startsWith('/admin')) {
      setIsGreetingVisible(false);
      setIsGreetingMounted(false);
      return;
    }

    if (greetingUnmountTimerRef.current) {
      window.clearTimeout(greetingUnmountTimerRef.current);
      greetingUnmountTimerRef.current = null;
    }

    greetingDismissedRef.current = false;
    setIsGreetingVisible(false);
    setIsGreetingMounted(false);

    let raf1 = 0;
    let raf2 = 0;

    const showTimer = window.setTimeout(() => {
      if (greetingDismissedRef.current) return;
      setIsGreetingMounted(true);
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          if (!greetingDismissedRef.current) {
            setIsGreetingVisible(true);
          }
        });
      });
    }, 800);

    return () => {
      window.clearTimeout(showTimer);
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [location.pathname, isWidgetDismissed]);

  // Automatically tuck greeting bubble away if user opens the widget or drags launcher
  useEffect(() => {
    if (!isMenuOpen && !isChatOpen && !isDragging) return;
    greetingDismissedRef.current = true;
    setIsGreetingVisible(false);
    if (!isGreetingMounted) return;

    const timer = window.setTimeout(() => {
      setIsGreetingMounted(false);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [isMenuOpen, isChatOpen, isDragging, isGreetingMounted]);

  // Clean up any active pointer listeners & timers on unmount
  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      if (resetDragFlagTimerRef.current) {
        window.clearTimeout(resetDragFlagTimerRef.current);
      }
      if (greetingUnmountTimerRef.current) {
        window.clearTimeout(greetingUnmountTimerRef.current);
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
    const originPos = clampPosition(launcherPos, viewport.width, viewport.height);
    let moved = false;
    let latestPos = originPos;
    const samples: Array<{ x: number; y: number; t: number }> = [
      { x: startClientX, y: startClientY, t: performance.now() },
    ];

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

      if (!moved && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
        moved = true;
        didDragRef.current = true;
        setIsDragging(true);
      }

      if (moved) {
        const now = performance.now();
        samples.push({ x: moveEvent.clientX, y: moveEvent.clientY, t: now });
        while (samples.length > 2 && now - samples[0].t > 120) {
          samples.shift();
        }

        const vp = getSafeViewport();
        latestPos = clampDragPosition(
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
        const firstSample = samples[0];
        const lastSample = samples[samples.length - 1];
        const dtSec = Math.max(0.016, (lastSample.t - firstSample.t) / 1000);
        const vx = (lastSample.x - firstSample.x) / dtSec;
        const vy = (lastSample.y - firstSample.y) / dtSec;

        const swipedLeftOff =
          latestPos.x <= -EDGE_DISMISS_OVERHANG_PX ||
          (vx < -FLICK_DISMISS_VELOCITY_PX && latestPos.x <= 48);
        const swipedRightOff =
          latestPos.x + LAUNCHER_SIZE >= vp.width + EDGE_DISMISS_OVERHANG_PX ||
          (vx > FLICK_DISMISS_VELOCITY_PX && latestPos.x + LAUNCHER_SIZE >= vp.width - 48);
        const swipedBottomOff =
          latestPos.y + LAUNCHER_SIZE >= vp.height + EDGE_DISMISS_OVERHANG_PX ||
          (vy > FLICK_DISMISS_VELOCITY_PX && latestPos.y + LAUNCHER_SIZE >= vp.height - 48);

        if (endEvent.type === 'pointerup' && (swipedLeftOff || swipedRightOff || swipedBottomOff)) {
          greetingDismissedRef.current = true;
          setIsGreetingVisible(false);
          setIsGreetingMounted(false);
          setIsMenuOpen(false);
          setIsChatOpen(false);
          setDragPos(null);
          setIsWidgetDismissed(true);
        } else {
          const finalPos = clampPosition(latestPos, vp.width, vp.height);
          const nextRatio = positionToRatio(finalPos, vp.width, vp.height);
          setSavedRatio(nextRatio);
          setDragPos(null);
        }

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

  const handleGreetingClick = () => {
    greetingDismissedRef.current = true;
    setIsGreetingVisible(false);
    setIsGreetingMounted(false);
    setIsChatOpen(false);
    setIsMenuOpen(true);
  };

  const handleDismissGreeting = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    greetingDismissedRef.current = true;
    setIsGreetingVisible(false);
    if (greetingUnmountTimerRef.current) {
      window.clearTimeout(greetingUnmountTimerRef.current);
    }
    greetingUnmountTimerRef.current = window.setTimeout(() => {
      setIsGreetingMounted(false);
    }, 280);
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

  // Compact icon-only floating pill anchored directly above (or below) the movable launcher
  const pillEstimatedWidth = 62;
  const rawMenuLeft = launcherCenterX - pillEstimatedWidth / 2;
  const menuLeft = Math.round(
    Math.min(
      Math.max(rawMenuLeft, panelMargin),
      Math.max(panelMargin, viewport.width - pillEstimatedWidth - panelMargin)
    )
  );
  const menuPlaceAbove = spaceAbove >= spaceBelow || spaceAbove >= 140;
  const menuPositionStyle: React.CSSProperties = menuPlaceAbove
    ? {
        left: `${menuLeft}px`,
        bottom: `${Math.round(viewport.height - launcherPos.y + panelGap)}px`,
      }
    : {
        left: `${menuLeft}px`,
        top: `${Math.round(launcherPos.y + LAUNCHER_SIZE + panelGap)}px`,
      };

  const anyOverlayOpen = isMenuOpen || isChatOpen;
  const placeGreetingOnRightSide = launcherPos.x < 170;

  const content = (
    <>
      {/* Compact Icon-Only Quick Launcher (Chatbot + WhatsApp) */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: menuPlaceAbove ? 10 : -10, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: menuPlaceAbove ? 8 : -8, scale: 0.92 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            style={menuPositionStyle}
            role="dialog"
            aria-label="Connect options"
            className="fixed z-[61] bg-white/95 backdrop-blur-md border border-[#E7E7E7] rounded-2xl shadow-2xl p-2 flex flex-col items-center gap-2 pointer-events-auto"
          >
            <button
              type="button"
              onClick={handleOpenChatbotFromMenu}
              aria-label="Website Chatbot"
              title="Website Chatbot"
              className="w-11 h-11 rounded-xl bg-[#171717] text-white flex items-center justify-center shadow-sm hover:scale-105 hover:shadow-md hover:ring-2 hover:ring-[#E50914]/40 active:scale-95 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]"
            >
              <MessageCircle className="w-5 h-5 text-[#E50914]" />
            </button>

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Direct"
                title="WhatsApp Direct"
                className="w-11 h-11 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white flex items-center justify-center shadow-sm hover:scale-105 hover:shadow-md hover:ring-2 hover:ring-[#25D366]/40 active:scale-95 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]"
              >
                <WhatsAppGlyph className="w-5 h-5" />
              </a>
            )}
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
        {/* Proactive Slide-Out Greeting Speech Bubble */}
        {isGreetingMounted && !anyOverlayOpen && (
          <div
            className={`group/bubble absolute top-1/2 -translate-y-1/2 z-[61] transition-all duration-300 ease-out ${
              placeGreetingOnRightSide ? 'left-[calc(100%+12px)]' : 'right-[calc(100%+12px)]'
            } ${
              isGreetingVisible
                ? 'opacity-100 translate-x-0 scale-100 pointer-events-auto'
                : placeGreetingOnRightSide
                ? 'opacity-0 -translate-x-4 scale-95 pointer-events-none'
                : 'opacity-0 translate-x-4 scale-95 pointer-events-none'
            }`}
          >
            <div className="relative bg-white border-2 border-neutral-900 group-hover/bubble:border-[#E50914] ring-4 ring-black/5 rounded-2xl shadow-xl flex items-center max-w-[calc(100vw-96px)] transition-colors">
              {/* Bordered Speech Bubble Pointer Aimed Directly at Floating Chat Launcher */}
              <span
                aria-hidden="true"
                className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rotate-45 pointer-events-none transition-colors ${
                  placeGreetingOnRightSide
                    ? '-left-[7px] border-b-2 border-l-2 border-neutral-900 group-hover/bubble:border-[#E50914]'
                    : '-right-[7px] border-t-2 border-r-2 border-neutral-900 group-hover/bubble:border-[#E50914]'
                }`}
              />

              <button
                type="button"
                onClick={handleGreetingClick}
                className="relative z-10 pl-3.5 pr-1.5 py-2 text-neutral-950 font-semibold text-sm tracking-tight whitespace-nowrap leading-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914] rounded-l-2xl"
              >
                Need help?
              </button>

              <button
                type="button"
                onClick={handleDismissGreeting}
                aria-label="Dismiss greeting"
                title="Dismiss"
                className="relative z-10 mr-1.5 w-5 h-5 rounded-full text-neutral-500 hover:text-neutral-950 hover:bg-neutral-100 flex items-center justify-center transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        <motion.button
          ref={launcherRef}
          whileHover={isDragging ? undefined : { scale: 1.07 }}
          whileTap={isDragging ? undefined : { scale: 0.94 }}
          onPointerDown={handleLauncherPointerDown}
          onClick={handleLauncherClick}
          aria-expanded={anyOverlayOpen}
          aria-label={
            anyOverlayOpen
              ? 'Close assistant or menu (drag to move or swipe edge to hide)'
              : 'Open Website Chatbot & WhatsApp options (drag to move or swipe edge to hide)'
          }
          title={
            anyOverlayOpen
              ? 'Close • Drag to move'
              : 'Chatbot & WhatsApp • Drag to move or swipe edge to dismiss'
          }
          className={`relative w-14 h-14 rounded-full hover:bg-[#E50914] transition-all duration-200 flex items-center justify-center touch-none select-none group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914] focus-visible:ring-offset-2 ${
            isDragging
              ? isNearOffScreenDismiss
                ? 'cursor-grabbing scale-90 opacity-55 shadow-2xl'
                : 'cursor-grabbing scale-105 shadow-2xl'
              : 'cursor-grab'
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

  if (isWidgetDismissed || location.pathname.startsWith('/admin')) {
    return null;
  }

  if (typeof document === 'undefined') {
    return content;
  }

  return createPortal(content, document.body);
};
