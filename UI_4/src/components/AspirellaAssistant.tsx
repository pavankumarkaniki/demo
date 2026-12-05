import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';

import {
  ArrowUp,
  Bot,
  ChevronDown,
  Minimize2,
  MessageCircle,
  Sparkles,
  X,
} from 'lucide-react';

import type { ApplicationTheme } from '../types';

import './AspirellaAssistant.css';

interface AspirellaAssistantProps {
  theme: ApplicationTheme;
  position?: 'left' | 'right';
}

interface ChatMessage {
  id: number;
  role: 'assistant' | 'user';
  text: string;
}

type AssistantMode = 'launcher' | 'welcome' | 'chat';

const suggestions = [
  'Explain technical documentation',
  'Help me understand Module 1',
  'What is technical writing?',
  'Give me a quick learning tip',
];

const getMockResponse = (message: string): string => {
  const query = message.toLowerCase();

  if (
    query.includes('documentation') ||
    query.includes('document')
  ) {
    return 'Technical documentation explains how a product, system, or process works. It helps users understand information and complete tasks correctly. Think of user manuals, installation guides, and engineering instructions. ✨';
  }

  if (
    query.includes('module') ||
    query.includes('chapter')
  ) {
    return 'Absolutely! Let’s explore your learning module step by step. Start by understanding the learning objectives, then move through each chapter. Take notes and try to connect each concept with a real-world example.';
  }

  if (
    query.includes('writing') ||
    query.includes('technical writer')
  ) {
    return 'Technical writing is the process of communicating complex information in a clear, structured, and easy-to-understand way. The goal is to help readers understand a topic or complete a task without confusion.';
  }

  if (
    query.includes('tip') ||
    query.includes('study') ||
    query.includes('learn')
  ) {
    return 'Here is a learning tip! 🌟 Try studying in focused 25-minute sessions. After each session, take a short break and explain what you learned in your own words. This helps you remember concepts better.';
  }

  if (
    query.includes('hello') ||
    query.includes('hi') ||
    query.includes('hey')
  ) {
    return 'Hey there! 😊 It is lovely to see you. What would you like to learn today? I am here to help!';
  }

  return 'That is a great question! 😊 Let’s break it down into simple steps so you can understand it more easily. Could you tell me a little more about the topic you want to explore?';
};

export default function AspirellaAssistant({
  theme,
  position = 'right',
}: AspirellaAssistantProps) {
  const isCad = theme === 'cad-paper';

  const [mode, setMode] = useState<AssistantMode>('launcher');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const messageEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const responseTimerRef = useRef<number | null>(null);

  // Scroll to the latest message and focus the input.
  useEffect(() => {
    if (mode !== 'chat') return;

    messageEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    });

    if (!isTyping) {
      inputRef.current?.focus();
    }
  }, [messages, isTyping, mode]);

  // Clear pending mock responses when the component unmounts.
  useEffect(() => {
    return () => {
      if (responseTimerRef.current !== null) {
        window.clearTimeout(responseTimerRef.current);
      }
    };
  }, []);

  // Close the popup when Escape is pressed.
  useEffect(() => {
    if (mode === 'launcher') return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeAssistant();
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [mode]);

  const openWelcome = () => {
    setMode('welcome');
  };

  const openChat = () => {
    setMessages([
      {
        id: Date.now(),
        role: 'assistant',
        text: "Hey there! ✨ I'm Aspirella, your friendly AI learning companion. I'm excited to learn with you! Ask me anything about your course, or choose one of the suggestions below.",
      },
    ]);

    setInput('');
    setIsTyping(false);
    setMode('chat');
  };

  const closeAssistant = () => {
    if (responseTimerRef.current !== null) {
      window.clearTimeout(responseTimerRef.current);
      responseTimerRef.current = null;
    }

    setIsTyping(false);
    setInput('');
    setMode('launcher');
  };

  const sendMessage = (message: string) => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || isTyping) return;

    if (responseTimerRef.current !== null) {
      window.clearTimeout(responseTimerRef.current);
      responseTimerRef.current = null;
    }

    const userMessage: ChatMessage = {
      id: Date.now(),
      role: 'user',
      text: trimmedMessage,
    };

    setMessages((previous) => [...previous, userMessage]);
    setInput('');
    setIsTyping(true);

    responseTimerRef.current = window.setTimeout(() => {
      const response: ChatMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        text: getMockResponse(trimmedMessage),
      };

      setMessages((previous) => [...previous, response]);
      setIsTyping(false);
      responseTimerRef.current = null;
    }, 1300);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <div
      className={[
        'aspirella-widget',
        `aspirella-position-${position}`,
        isCad ? 'aspirella-cad' : 'aspirella-dark',
        mode !== 'launcher' ? 'aspirella-widget-open' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* WELCOME POPUP */}

      {mode === 'welcome' && (
        <section
          className="aspirella-panel aspirella-welcome"
          role="dialog"
          aria-modal="false"
          aria-label="Meet Aspirella"
        >
          <div className="aspirella-panel-top">
            <span className="aspirella-online">
              <span />
              YOUR AI LEARNING COMPANION
            </span>

            <button
              type="button"
              className="aspirella-icon-button"
              onClick={closeAssistant}
              aria-label="Close Aspirella"
              title="Close"
            >
              <X size={18} />
            </button>
          </div>

          <div className="aspirella-welcome-avatar">
            <div className="aspirella-avatar-orbit" />

            <div className="aspirella-avatar-face">
              <span role="img" aria-label="Aspirella">
                👩🏻‍💻
              </span>

              <Sparkles
                className="aspirella-avatar-sparkle"
                size={19}
              />
            </div>
          </div>

          <span className="aspirella-welcome-kicker">
            A LITTLE HELP. A LOT OF PROGRESS.
          </span>

          <h2>
            Let’s Meet <span>Aspirella!</span>
          </h2>

          <p>
            Hi! I'm Aspirella, your friendly learning companion.
            Let's make learning easier, clearer, and more enjoyable.
          </p>

          <button
            type="button"
            className="aspirella-primary-button"
            onClick={openChat}
          >
            <MessageCircle size={17} />

            <span>Start a Conversation</span>

            <ArrowUp
              size={16}
              className="aspirella-button-arrow"
            />
          </button>

          <span className="aspirella-welcome-note">
            Always here when you need a little guidance ✨
          </span>
        </section>
      )}

      {/* CHAT POPUP */}

      {mode === 'chat' && (
        <section
          className="aspirella-panel aspirella-chat"
          role="dialog"
          aria-modal="false"
          aria-label="Chat with Aspirella"
        >
          <header className="aspirella-chat-header">
            <div className="aspirella-chat-identity">
              <div className="aspirella-mini-avatar">
                <span>👩🏻‍💻</span>
                <i />
              </div>

              <div>
                <strong>Aspirella</strong>

                <span>
                  <i />
                  Online · Ready to help
                </span>
              </div>
            </div>

            <div className="aspirella-chat-actions">
              <button
                type="button"
                className="aspirella-icon-button"
                onClick={() => setMode('welcome')}
                aria-label="Minimize chat"
                title="Back to welcome"
              >
                <Minimize2 size={17} />
              </button>

              <button
                type="button"
                className="aspirella-icon-button"
                onClick={closeAssistant}
                aria-label="Close chat"
                title="Close"
              >
                <X size={18} />
              </button>
            </div>
          </header>

          <div className="aspirella-chat-intro">
            <Sparkles size={15} />
            Your personal learning space
          </div>

          <div className="aspirella-messages">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`aspirella-message aspirella-message-${message.role}`}
              >
                {message.role === 'assistant' && (
                  <span className="aspirella-message-avatar">
                    <Bot size={15} />
                  </span>
                )}

                <div className="aspirella-message-bubble">
                  {message.text}
                </div>
              </div>
            ))}

            {messages.length <= 1 && (
              <div className="aspirella-suggestions">
                <span>TRY ASKING ME</span>

                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => sendMessage(suggestion)}
                    disabled={isTyping}
                  >
                    {suggestion}
                    <ArrowUp size={13} />
                  </button>
                ))}
              </div>
            )}

            {isTyping && (
              <div className="aspirella-message aspirella-message-assistant">
                <span className="aspirella-message-avatar">
                  <Bot size={15} />
                </span>

                <div
                  className="aspirella-typing"
                  aria-label="Aspirella is typing"
                  role="status"
                >
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            )}

            <div ref={messageEndRef} />
          </div>

          <form
            className="aspirella-chat-input"
            onSubmit={handleSubmit}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask Aspirella anything..."
              aria-label="Message Aspirella"
              disabled={isTyping}
            />

            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
            >
              <ArrowUp size={19} />
            </button>
          </form>

          <div className="aspirella-chat-disclaimer">
            Aspirella is currently using demo responses.
          </div>
        </section>
      )}

      {/* FLOATING LAUNCHER */}

      {mode === 'launcher' && (
        <button
          type="button"
          className="aspirella-launcher"
          onClick={openWelcome}
          aria-label="Let's meet Aspirella"
          aria-haspopup="dialog"
        >
          <span className="aspirella-launcher-avatar">
            <span>👩🏻‍💻</span>
            <i />
          </span>

          <span className="aspirella-launcher-label">
            <strong>Let’s Meet Aspirella</strong> 
          </span>

          <span className="aspirella-launcher-arrow">
            <ChevronDown size={17} />
          </span>
        </button>
      )}
    </div>
  );
}