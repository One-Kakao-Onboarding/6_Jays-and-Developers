"use client"

import { ChevronLeft, Gift, PartyPopper, Heart, Briefcase, Sparkles } from "lucide-react"
import type { Screen } from "@/app/page"

interface AiMessageTypeProps {
  groupName: string
  onNavigate: (screen: Screen, group?: string) => void
  onSelectType: (type: string) => void
}

const messageTypes = [
  {
    id: "newyear",
    icon: PartyPopper,
    title: "새해 인사",
    description: "새해 복 많이 받으세요!",
    color: "#FFE4E1",
    iconColor: "#FF6B6B",
  },
  {
    id: "chuseok",
    icon: Gift,
    title: "명절 인사",
    description: "설날/추석 명절 인사",
    color: "#E8F5E9",
    iconColor: "#4CAF50",
  },
  {
    id: "thanks",
    icon: Heart,
    title: "감사 인사",
    description: "고마운 마음을 전해요",
    color: "#FCE4EC",
    iconColor: "#E91E63",
  },
  {
    id: "business",
    icon: Briefcase,
    title: "업무 안내",
    description: "업무 관련 공지사항",
    color: "#E3F2FD",
    iconColor: "#2196F3",
  },
]

export default function AiMessageType({ groupName, onNavigate, onSelectType }: AiMessageTypeProps) {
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
        <button onClick={() => onNavigate("group-detail", groupName)} className="p-1">
          <ChevronLeft className="w-6 h-6 text-[#191919]" />
        </button>
        <span className="text-lg font-semibold text-[#191919]">AI 퀵 메시지</span>
        <div className="w-6"></div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {/* Group Info */}
        <div className="flex items-center gap-3 mb-6 p-4 bg-[#f5f5f5] rounded-xl">
          <div className="w-12 h-12 rounded-2xl bg-[#d2e3f8] flex items-center justify-center">
            <span className="text-lg font-bold text-[#4a90d9]">#</span>
          </div>
          <div>
            <p className="font-semibold text-[#191919]">{groupName} 그룹</p>
            <p className="text-sm text-[#767676]">12명에게 맞춤 메시지 전송</p>
          </div>
        </div>

        {/* AI Badge */}
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-4 h-4 text-[#FFD700]" />
          <span className="text-sm font-medium text-[#191919]">AI가 관계에 맞는 문구를 추천해드려요</span>
        </div>

        {/* Message Type Selection */}
        <p className="text-xs text-[#767676] mb-3">어떤 메시지를 보낼까요?</p>

        <div className="flex flex-col gap-3">
          {messageTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => onSelectType(type.id)}
              className="flex items-center gap-4 p-4 rounded-xl border border-[#e5e5e5] hover:border-[#fee500] hover:bg-[#fffef5] transition-all"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: type.color }}
              >
                <type.icon className="w-6 h-6" style={{ color: type.iconColor }} />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium text-[#191919]">{type.title}</p>
                <p className="text-sm text-[#767676]">{type.description}</p>
              </div>
              <ChevronLeft className="w-5 h-5 text-[#c2c2c2] rotate-180" />
            </button>
          ))}
        </div>

        {/* Info */}
        <div className="mt-6 p-4 bg-[#f9f9f9] rounded-xl">
          <p className="text-xs text-[#767676] leading-relaxed">
            AI가 대화 내역을 분석하여 각 친구와의 친밀도를 파악하고, 관계에 맞는 최적화된 문구를 추천합니다.
            <br />
            <br />
            예시:
            <br />- 거래처: 격식체 존대말
            <br />- 친한 친구: 친근한 반말
          </p>
        </div>
      </div>
    </div>
  )
}
