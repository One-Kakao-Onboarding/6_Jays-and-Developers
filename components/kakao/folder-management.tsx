"use client"

import { ChevronLeft } from "lucide-react"
import { useEffect, useState } from "react"
import type { Screen } from "@/app/page"

interface FolderManagementProps {
  onNavigate: (screen: Screen, group?: string, fromFolderIcon?: boolean) => void
  showAiHighlight?: boolean
}

// AI recommended folders based on friend groups (hashtags)
const aiRecommendedFolders = [
  { id: 1, name: "업무" },
  { id: 2, name: "가족" },
  { id: 3, name: "친구들" },
]

export default function FolderManagement({ onNavigate, showAiHighlight }: FolderManagementProps) {
  const [isSparkleVisible, setIsSparkleVisible] = useState(false)
  const [showGradient, setShowGradient] = useState(false)

  useEffect(() => {
    if (showAiHighlight) {
      setIsSparkleVisible(true)
      setShowGradient(true)

      const gradientTimer = setTimeout(() => {
        setShowGradient(false)
      }, 1000)

      return () => {
        clearTimeout(gradientTimer)
      }
    }
  }, [showAiHighlight])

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
        <button onClick={() => onNavigate("chat-list")}>
          <ChevronLeft className="w-6 h-6 text-[#191919]" />
        </button>
        <span className="text-base font-semibold text-[#191919]">채팅방 폴더 관리</span>
        <button className="text-sm text-[#767676]">완료</button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Existing Folder - ChatGPT */}
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <span className="text-base font-medium text-[#191919]">ChatGPT</span>
            <button className="px-3 py-1.5 border border-[#d9d9d9] rounded-full text-sm text-[#767676]">제외</button>
          </div>
        </div>

        {/* Create Folder Button */}
        <div className="px-4 py-2">
          <button className="w-full py-3 bg-[#f5f5f5] rounded-lg text-sm text-[#767676]">+ 폴더 만들기</button>
        </div>

        {/* AI Recommended Folders Section */}
        <div className="px-4 py-4 mt-4">
          <div className="flex items-center gap-2 mb-4">
            <p className={`text-sm font-semibold ${showGradient ? "animate-gradient-shimmer" : "text-[#191919]"}`}>
              AI 추천 폴더
            </p>
            {isSparkleVisible && <span className="animate-sparkle text-base">✨</span>}
          </div>

          {aiRecommendedFolders.map((folder) => (
            <div key={folder.id} className="flex items-center justify-between py-3">
              <span className="text-sm text-[#191919]">{folder.name}</span>
              <button
                className="px-4 py-1.5 border border-[#d9d9d9] rounded-full text-sm text-[#191919]"
                onClick={() => onNavigate("chat-room-selection", folder.name)}
              >
                추가
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
