"use client"

import { ChevronLeft, Settings, Send } from "lucide-react"
import { useState, useEffect } from "react"
import type { Screen } from "@/app/page"

interface Friend {
  id: string
  name: string
  tags: string[]
}

interface GroupDetailProps {
  groupName: string
  onNavigate: (screen: Screen, group?: string) => void
  userId: string
}

export default function GroupDetail({ groupName, onNavigate, userId }: GroupDetailProps) {
  const [members, setMembers] = useState<Friend[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId || !groupName) return

    const fetchGroupMembers = async () => {
      try {
        setLoading(true)
        const res = await fetch(`/api/friends/${userId}`)
        const allFriends: Friend[] = await res.json()
        // Filter friends who have this specific tag/group
        const taggedFriends = allFriends.filter(f => f.tags && f.tags.includes(groupName))
        setMembers(taggedFriends)
      } catch (error) {
        console.error("Failed to fetch group members", error)
      } finally {
        setLoading(false)
      }
    }

    fetchGroupMembers()
  }, [userId, groupName])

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
        <button onClick={() => onNavigate("friends")} className="p-1">
          <ChevronLeft className="w-6 h-6 text-[#191919]" />
        </button>
        <span className="text-lg font-semibold text-[#191919]">{groupName}</span>
        <button onClick={() => onNavigate("group-settings", groupName)} className="p-1">
          <Settings className="w-5 h-5 text-[#191919]" />
        </button>
      </div>

      {/* Sort Options & Count */}
      <div className="flex items-center justify-between px-4 py-2">
        <span className="text-sm text-[#767676]">친구 {members.length}</span>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-[#191919]">가나다순</span>
          <span className="text-[#c2c2c2]">·</span>
          <span className="text-[#767676]">업데이트순</span>
        </div>
      </div>

      {/* Members List */}
      <div className="flex-1 overflow-y-auto pb-24">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <span className="text-sm text-[#767676]">로딩 중...</span>
          </div>
        ) : members.length > 0 ? (
          members.map((member) => (
            <div key={member.id} className="flex items-center gap-3 px-4 py-2.5">
              <div className="w-12 h-12 rounded-2xl bg-[#d9d9d9] flex items-center justify-center text-lg">
                {member.name.charAt(0)}
              </div>
              <span className="text-sm font-medium text-[#191919]">{member.name}</span>
            </div>
          ))
        ) : (
          <div className="flex items-center justify-center py-8">
            <span className="text-sm text-[#767676]">이 그룹에 등록된 친구가 없습니다.</span>
          </div>
        )}
      </div>

      <div className="absolute bottom-6 left-0 right-0 px-4">
        <button
          onClick={() => onNavigate("ai-message-type", groupName)}
          className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#fee500] rounded-xl text-[#191919] font-semibold shadow-lg"
        >
          <Send className="w-5 h-5" />
          <span>AI 퀵 메시지 보내기</span>
        </button>
      </div>
    </div>
  )
}
