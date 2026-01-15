"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, Check, Edit3, RefreshCw, Send, Sparkles } from "lucide-react"
import type { Screen } from "@/app/page"

interface AiMessagePreviewProps {
  groupName: string
  messageType: string
  onNavigate: (screen: Screen, group?: string) => void
  userId: string
}

interface MessageData {
  id: number
  name: string
  nickname: string // using name for now
  relationship: string // mock 'casual'
  intimacy: number // mock 5
  message: string
  selected: boolean
}

const messageTypeLabels: Record<string, string> = {
  newyear: "새해 인사",
  chuseok: "명절 인사",
  thanks: "감사 인사",
  business: "업무 안내",
}

const intimacyLabels: Record<string, string> = {
  formal: "격식체",
  "semi-formal": "존댓말",
  casual: "친근체",
}

export default function AiMessagePreview({ groupName, messageType, onNavigate, userId }: AiMessagePreviewProps) {
  const [messages, setMessages] = useState<MessageData[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editText, setEditText] = useState("")
  const [isGenerating, setIsGenerating] = useState(true)
  const [showSentModal, setShowSentModal] = useState(false)

  // Fetch Friends and Generate Messages
  useEffect(() => {
    if (!userId || !groupName) return;

    setIsGenerating(true);

    const generateAndLoad = async () => {
      try {
        // 1. Fetch Friends in Group
        const friendsRes = await fetch(`/api/friends/${userId}`);
        const friendsData = await friendsRes.json();
        const groupFriends = friendsData.filter((f: any) => f.tags && f.tags.includes(groupName));

        // 2. Generate Message (calling backend with 'situation' = messageType)
        // Ideally we call for each friend, but for speed we call once and reuse or call for each.
        // Let's call once for simplicity of migration then replicate.
        const genRes = await fetch('/api/chat/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            situation: messageTypeLabels[messageType] || messageType,
            tag: groupName,
            userId
          })
        });
        const genData = await genRes.json();
        const baseText = genData.text; // Text with {name} placeholder

        // 3. Populate Messages
        const newMessages = groupFriends.map((f: any, index: number) => ({
          id: Number(f.id) || index,
          name: f.name,
          nickname: f.name,
          relationship: "casual", // Mock
          intimacy: 5, // Mock
          message: baseText.replace("{name}", f.name), // Pre-fill name
          selected: true
        }));

        setMessages(newMessages);
      } catch (e) {
        console.error("Analysis failed", e);
      } finally {
        setIsGenerating(false);
      }
    };

    generateAndLoad();
  }, [userId, groupName, messageType]);

  const toggleSelect = (id: number) => {
    setMessages((prev) => prev.map((msg) => (msg.id === id ? { ...msg, selected: !msg.selected } : msg)))
  }

  const startEdit = (id: number, currentMessage: string) => {
    setEditingId(id)
    setEditText(currentMessage)
  }

  const saveEdit = (id: number) => {
    setMessages((prev) => prev.map((msg) => (msg.id === id ? { ...msg, message: editText } : msg)))
    setEditingId(null)
    setEditText("")
  }

  const regenerateMessage = async (id: number) => {
    // Re-call API for this specific friend? For now just mock append.
    setMessages((prev) => prev.map((msg) => (msg.id === id ? { ...msg, message: msg.message + " (재생성됨)" } : msg)))
  }

  const selectedCount = messages.filter((m) => m.selected).length

  const handleSend = async () => {
    // Send to backend
    const selectedMessages = messages.filter(m => m.selected);

    // We can call /api/chat/bulk_send, but that endpoint takes 'message' template and 'tag'.
    // Here we have *individual* messages.
    // So we should probably call /api/chat/send for each one OR /api/chat/bulk_send needs update to accept list.
    // Given the previous bulk_send took a template, let's just send strictly to selected users individually using /api/chat/send
    // OR create a new endpoint?
    // Let's iterate and call /api/chat/send for now.

    setShowSentModal(true)

    for (const msg of selectedMessages) {
      await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: userId,
          receiverId: msg.name, // using name as per server.js logic
          text: msg.message
        })
      });
    }

    setTimeout(() => {
      setShowSentModal(false)
      onNavigate("group-detail", groupName)
    }, 2000)
  }

  return (
    <div className="flex flex-col h-screen bg-[#ffffff]">
      {/* Status Bar */}
      <div className="flex items-center justify-between px-6 py-2 text-[#191919]">
        <span className="text-sm font-semibold">9:41</span>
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
      <div className="flex items-center justify-between px-4 py-3">
        <button onClick={() => onNavigate("ai-message-type", groupName)} className="p-1">
          <ChevronLeft className="w-6 h-6 text-[#191919]" />
        </button>
        <span className="text-lg font-semibold text-[#191919]">메시지 미리보기</span>
        <div className="w-6"></div>
      </div>

      {/* Type Badge */}
      <div className="px-4 pb-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#f5f5f5] rounded-full">
          <Sparkles className="w-3.5 h-3.5 text-[#FFD700]" />
          <span className="text-xs font-medium text-[#767676]">
            {messageTypeLabels[messageType] || "메시지"} · {selectedCount}명 선택됨
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-2 pb-24">
        {isGenerating ? (
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <div className="w-12 h-12 border-4 border-[#fee500] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm text-[#767676]">AI가 맞춤 문구를 생성하고 있어요...</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {messages.length === 0 ? (
              <div className="text-center text-gray-400 py-10">
                해당 그룹에 친구가 없습니다.
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-4 rounded-xl border transition-all ${msg.selected ? "border-[#fee500] bg-[#fffef5]" : "border-[#e5e5e5] bg-[#fafafa]"
                    }`}
                >
                  {/* Header */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#d9d9d9]"></div>
                      <div>
                        <p className="text-sm font-medium text-[#191919]">{msg.name}</p>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded ${msg.relationship === "formal"
                            ? "bg-[#E3F2FD] text-[#2196F3]"
                            : msg.relationship === "semi-formal"
                              ? "bg-[#FFF3E0] text-[#FF9800]"
                              : "bg-[#E8F5E9] text-[#4CAF50]"
                            }`}
                        >
                          {intimacyLabels[msg.relationship]}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleSelect(msg.id)}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${msg.selected ? "bg-[#fee500] border-[#fee500]" : "border-[#d9d9d9]"
                        }`}
                    >
                      {msg.selected && <Check className="w-4 h-4 text-[#191919]" />}
                    </button>
                  </div>

                  {/* Message */}
                  {editingId === msg.id ? (
                    <div className="mt-2">
                      <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="w-full p-3 text-sm border border-[#d9d9d9] rounded-lg resize-none focus:outline-none focus:border-[#fee500]"
                        rows={3}
                      />
                      <div className="flex justify-end gap-2 mt-2">
                        <button
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 text-xs text-[#767676] border border-[#d9d9d9] rounded-lg"
                        >
                          취소
                        </button>
                        <button
                          onClick={() => saveEdit(msg.id)}
                          className="px-3 py-1.5 text-xs text-[#191919] bg-[#fee500] rounded-lg"
                        >
                          저장
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm text-[#191919] leading-relaxed mt-2 p-3 bg-[#ffffff] rounded-lg border border-[#f0f0f0]">
                        {msg.message}
                      </p>
                      {/* Actions */}
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => startEdit(msg.id, msg.message)}
                          className="flex items-center gap-1 px-2 py-1 text-xs text-[#767676] hover:text-[#191919]"
                        >
                          <Edit3 className="w-3 h-3" />
                          수정
                        </button>
                        <button
                          onClick={() => regenerateMessage(msg.id)}
                          className="flex items-center gap-1 px-2 py-1 text-xs text-[#767676] hover:text-[#191919]"
                        >
                          <RefreshCw className="w-3 h-3" />
                          재생성
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Bottom Action */}
      {!isGenerating && messages.length > 0 && (
        <div className="absolute bottom-6 left-0 right-0 px-4">
          <button
            onClick={handleSend}
            disabled={selectedCount === 0}
            className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold shadow-lg transition-all ${selectedCount > 0 ? "bg-[#fee500] text-[#191919]" : "bg-[#e5e5e5] text-[#999999]"
              }`}
          >
            <Send className="w-5 h-5" />
            <span>{selectedCount}명에게 전송하기</span>
          </button>
        </div>
      )}

      {/* Sent Modal */}
      {showSentModal && (
        <div className="fixed inset-0 bg-[#000000]/50 flex items-center justify-center z-50">
          <div className="bg-[#ffffff] rounded-2xl p-6 mx-4 text-center animate-in fade-in zoom-in duration-200">
            <div className="w-16 h-16 mx-auto mb-4 bg-[#E8F5E9] rounded-full flex items-center justify-center">
              <Check className="w-8 h-8 text-[#4CAF50]" />
            </div>
            <p className="text-lg font-semibold text-[#191919] mb-2">전송 완료!</p>
            <p className="text-sm text-[#767676]">{selectedCount}명에게 메시지를 보냈습니다.</p>
          </div>
        </div>
      )}
    </div>
  )
}
