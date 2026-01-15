"use client"

import { useState, useEffect, useRef } from "react"
import { ChevronLeft, Search, Menu, Plus, Smile, Check, Lock, Unlock } from "lucide-react"
import type { Screen } from "@/app/page"
import { io, Socket } from "socket.io-client"

interface ChatRoomProps {
  chatId: number // Keeping as number for now, but backend likely uses string combinations
  chatName: string
  onNavigate: (screen: Screen) => void
  userId: string
}

interface Message {
  id: number
  senderId: string
  text: string
  timestamp: string
  type?: string
  content?: any
}

// Tag reasons mapping for UI display
const TAG_REASONS: Record<string, string> = {
  "회사": "업무 관련 대화나 직함 사용이 감지되었어요",
  "친구": "친근한 반말 사용이 감지되었어요",
  "가족": "가족 호칭 사용이 감지되었어요",
  "친척": "친척 호칭 사용이 감지되었어요",
  "동호회": "취미 관련 대화가 감지되었어요",
  "학교선배": "학교 생활 관련 대화가 감지되었어요",
  "학교후배": "학교 생활 관련 대화가 감지되었어요",
  "게임친구": "게임 관련 대화가 감지되었어요",
  "밥친구": "식사 관련 대화가 감지되었어요",
  "연인": "달달한 대화가 감지되었어요"
}

export default function ChatRoom({ chatId, chatName, onNavigate, userId }: ChatRoomProps) {
  const [suggestionData, setSuggestionData] = useState<{ tag: string; reason: string } | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputMessage, setInputMessage] = useState("")
  const [isLockMode, setIsLockMode] = useState(false)
  const [isGroupLocked, setIsGroupLocked] = useState(false)
  const [lockedGroupName, setLockedGroupName] = useState<string | null>(null)
  const [isUnlocked, setIsUnlocked] = useState(false)
  const socketRef = useRef<Socket | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Check Lock Mode (individual chat lock + group lock)
  useEffect(() => {
    const checkLocks = async () => {
      // Check individual chat lock
      const isChatLocked = localStorage.getItem(`chat_lock_${userId}_${chatName}`) === 'true'

      // Check group lock - fetch friend's tags and check if any group is locked
      try {
        const res = await fetch(`/api/friends/${userId}`)
        const friends = await res.json()
        const friend = friends.find((f: any) => f.name === chatName || f.id === chatName)

        if (friend && friend.tags) {
          for (const tag of friend.tags) {
            const groupLockState = localStorage.getItem(`lock_${tag}`)
            if (groupLockState === 'true') {
              setIsGroupLocked(true)
              setLockedGroupName(tag)
              break
            }
          }
        }
      } catch (err) {
        console.error("Failed to check group lock", err)
      }

      setIsLockMode(isChatLocked)
    }

    checkLocks()
  }, [userId, chatName])

  const toggleLockMode = () => {
    const newMode = !isLockMode
    localStorage.setItem(`chat_lock_${userId}_${chatName}`, String(newMode))
    setIsLockMode(newMode)
    setIsUnlocked(false)
  }

  // Combined lock state (either individual or group lock)
  const isEffectivelyLocked = isLockMode || isGroupLocked

  // Debounced AI Analysis
  useEffect(() => {
    if (messages.length === 0) return;

    // Only analyze if there are enough messages (at least 5)
    if (messages.length < 5) return;

    const timeout = setTimeout(async () => {
      try {
        const res = await fetch('/api/chat/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages,
            userId,
            friendId: chatName
          })
        });
        const data = await res.json();
        if (data.suggestion) {
          setSuggestionData({
            tag: data.suggestion,
            reason: TAG_REASONS[data.suggestion] || "대화 패턴을 분석했어요"
          });
        }
      } catch (err) {
        console.error("Analysis failed", err);
      }
    }, 5000); // 5 second debounce after 5+ messages exchanged

    return () => clearTimeout(timeout);
  }, [messages])

  // Connect Socket and Fetch History
  useEffect(() => {
    if (!userId || !chatName) return;

    // Fetch history
    // Note: Backend mocks chat rooms based on sender/receiver pair.
    // We assume chatName is the friend's name (receiver).
    // chatId in props might be dummy ID from list, so we rely on names for now as per server.js logic.
    fetch(`/api/chats/${userId}/${chatName}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setMessages(data.map((m: any) => ({
            id: m.id,
            senderId: m.senderId,
            text: m.text,
            timestamp: m.timestamp
          })));
        }
      })
      .catch(err => console.error("Failed to fetch history", err));

    // Socket Connection
    // Since Next.js proxying /api, we need to point socket to backend port (4000)
    socketRef.current = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000');

    socketRef.current.on('connect', () => {
      console.log('Socket connected:', socketRef.current?.id);
      // Join room AFTER connection is established
      socketRef.current?.emit('joinRoom', { user1: userId, user2: chatName });
      console.log('Joined room:', userId, chatName);
    });

    socketRef.current.on('newMessage', (data: { message: Message }) => {
      console.log('Received new message:', data.message);
      setMessages(prev => {
        // Prevent duplicates by checking if message already exists
        const exists = prev.some(m => m.id === data.message.id);
        if (exists) {
          console.log('Message already exists, skipping');
          return prev;
        }
        return [...prev, data.message];
      });
      scrollToBottom();
    });

    return () => {
      console.log('Disconnecting socket');
      socketRef.current?.disconnect();
    }
  }, [userId, chatName]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const newMsg = {
      senderId: userId,
      receiverId: chatName, // Using name as ID for mock backend
      text: inputMessage
    };

    try {
      // Clear input immediately for better UX
      const messageToSend = inputMessage;
      setInputMessage("");
      if (isEffectivelyLocked) {
        setIsUnlocked(false)
      }

      // Send to server - socket event will update UI
      await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMsg)
      });
    } catch (e) {
      console.error("Send failed", e);
      // Restore message on error
      setInputMessage(newMsg.text);
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return; // Ignore if IME is composing (for Korean input)
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  }

  const handleAddTag = async () => {
    if (!suggestionData) return;

    try {
      const res = await fetch('/api/friends/tag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, friendId: chatName, tag: suggestionData.tag })
      });
      if (res.ok) {
        setSuggestionData(null);
      }
    } catch (e) {
      console.error(e);
    }
  }

  const handleDismissTag = () => {
    setSuggestionData(null)
  }

  return (
    <div className="flex flex-col h-screen bg-[#b2c7d9]">
      {/* Status Bar */}
      <div className="flex items-center justify-between px-6 py-2 text-[#191919] bg-[#b2c7d9]">
        <span className="text-sm font-semibold">11:28</span>
        {/* ... (Status bar content same as before) ... */}
        <div className="flex items-center gap-1">
          <div className="flex gap-[2px]">
            <div className="w-[3px] h-[10px] bg-[#191919] rounded-sm"></div>
            <div className="w-[3px] h-[12px] bg-[#191919] rounded-sm"></div>
            <div className="w-[3px] h-[14px] bg-[#191919] rounded-sm"></div>
            <div className="w-[3px] h-[16px] bg-[#191919] rounded-sm"></div>
          </div>
          <svg className="w-4 h-4 ml-1" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 3C7.5 3 3.75 5.25 2 8.5L12 21l10-12.5C20.25 5.25 16.5 3 12 3z" />
          </svg>
          <div className="w-6 h-3 bg-[#191919] rounded-sm ml-1"></div>
        </div>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between px-2 py-2 bg-[#b2c7d9]">
        <div className="flex items-center gap-1">
          <button onClick={() => onNavigate("chat-list")} className="p-2">
            <ChevronLeft className="w-6 h-6 text-[#191919]" />
          </button>
          <span className="text-[#191919] font-medium">722</span>
        </div>
        <span className="text-base font-semibold text-[#191919]">{chatName}</span>
        <div className="flex items-center gap-3 pr-2">
          <button onClick={toggleLockMode}>
            {isLockMode ? <Lock className="w-5 h-5 text-[#191919]" /> : <Unlock className="w-5 h-5 text-[#767676]" />}
          </button>
          <Search className="w-5 h-5 text-[#191919]" />
          <Menu className="w-5 h-5 text-[#191919]" />
        </div>
      </div>

      {/* Announcement Banner */}
      <div className="mx-3 mb-2">
        <div className="flex items-center justify-between bg-[#ffffff] rounded-lg px-3 py-2.5 shadow-sm">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-[#3b82f6]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 12l2-2v8c0 .55.45 1 1 1h2c.55 0 1-.45 1-1v-6h2v6c0 .55.45 1 1 1h2c.55 0 1-.45 1-1v-8l2 2 1-1-8-8-8 8 1 1zm14-7h2v2l-2-2z" />
            </svg>
            <span className="text-sm font-medium text-[#191919]">676902</span>
          </div>
          <Check className="w-5 h-5 text-[#767676]" />
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        {messages.map((message) => {
          const isMe = message.senderId === userId;
          return (
            <div key={message.id} className={`flex ${isMe ? "justify-end items-end" : "justify-start items-start"} gap-1 mb-1`}>
              {!isMe && (
                <div className="w-10 h-10 rounded-xl bg-gray-300 mr-2"></div>
              )}
              <div className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                {!isMe && <span className="text-xs text-gray-600 mb-1">{chatName}</span>}
                <div className={`rounded-lg px-3 py-2 max-w-[200px] ${isMe ? "bg-[#fee500]" : "bg-white"}`}>
                  <span className="text-sm text-[#191919]">{message.text}</span>
                </div>
              </div>
              {/* Time logic needed here if we want detailed time display */}
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </div>

      {suggestionData && (
        <div className="mx-3 mb-2">
          {/* ... Tag Suggestion UI ... */}
          <div className="flex items-center justify-between bg-[#3d3d3d] rounded-xl px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="bg-[#f5f5f5] text-[#191919] text-xs font-medium px-2.5 py-1 rounded-full">
                #{suggestionData.tag}
              </span>
              <span className="text-sm text-[#ffffff]">{suggestionData.reason}</span>
            </div>
            <div className="flex gap-2">
              <button onClick={handleAddTag} className="text-sm text-[#87ceeb] font-semibold">
                추가
              </button>
              <button onClick={handleDismissTag} className="text-sm text-[#ff6b6b] font-semibold">
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="bg-[#ffffff] px-3 py-2">
        {isEffectivelyLocked && !isUnlocked ? (
          <button
            onClick={() => setIsUnlocked(true)}
            className="w-full flex items-center justify-center gap-2 bg-[#f5f5f5] text-[#191919] font-medium py-3 rounded-md"
          >
            <Lock className="w-4 h-4" />
            {isGroupLocked
              ? `그룹 잠금 해제 (${lockedGroupName})`
              : "대화 잠금 해제"}
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button className="p-2">
              <Plus className="w-6 h-6 text-[#767676]" />
            </button>
            <div className="flex-1 flex items-center bg-[#f5f5f5] rounded-full px-4 py-2">
              <input
                type="text"
                placeholder="메시지 입력"
                className="flex-1 bg-transparent text-sm outline-none"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                autoFocus={isUnlocked}
              />
              <Smile className="w-5 h-5 text-[#767676]" />
            </div>
            <button className="p-2">
              <span className="text-xl font-bold text-[#767676]">#</span>
            </button>
          </div>
        )}
      </div>

      {/* Home Indicator */}
      <div className="flex justify-center py-2 bg-[#ffffff]">
        <div className="w-32 h-1 bg-[#191919] rounded-full"></div>
      </div>
    </div>
  )
}
