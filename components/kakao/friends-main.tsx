"use client"

import {
  LogOut,
  UserPlus,
  Gift,
  Settings,
  ChevronRight,
  User,
  MessageCircle,
  Play,
  Bell,
  MoreHorizontal,
  Hash,
} from "lucide-react"
import { useState, useEffect } from "react"
import type { Screen } from "@/app/page"

interface Friend {
  id: string
  name: string
  tags: string[]
  hasStory?: boolean
}

interface Group {
  id: string
  name: string
  count: number
  color: string
}

interface FriendsMainProps {
  onNavigate: (screen: Screen, group?: string) => void
  userId: string
  onOpenChat: (chatId: number, chatName: string) => void
  onLogout: () => void
}

const TAG_COLORS: Record<string, string> = {
  "직장동료": "#d2e3f8",
  "친구": "#f3e3c2",
  "가족": "#f6dce3",
  "동호회": "#dbe6dd",
  "기타": "#e0e0e0"
}

export default function FriendsMain({ onNavigate, userId, onOpenChat, onLogout }: FriendsMainProps) {
  const [friends, setFriends] = useState<Friend[]>([])
  const [groups, setGroups] = useState<Group[]>([])
  const [showAddInput, setShowAddInput] = useState(false)
  const [newFriendId, setNewFriendId] = useState("")
  // Removed searchQuery state

  useEffect(() => {
    if (!userId) return

    const fetchData = async () => {
      try {
        const friendsRes = await fetch(`/api/friends/${userId}`)
        const data: Friend[] = await friendsRes.json()
        setFriends(data)
      } catch (e) {
        console.error("Failed to fetch friends", e)
      }
    }

    fetchData()
  }, [userId])

  // Group friends by tags
  useEffect(() => {
    const groupMap = new Map<string, number>()

    friends.forEach(friend => {
      friend.tags?.forEach(tag => {
        groupMap.set(tag, (groupMap.get(tag) || 0) + 1)
      })
    })

    const newGroups = Array.from(groupMap.entries()).map(([name, count], index) => ({
      id: index.toString(),
      name,
      count,
      color: TAG_COLORS[name] || TAG_COLORS["기타"]
    }))

    setGroups(newGroups)
  }, [friends])

  const handleAddFriend = async () => {
    if (!newFriendId.trim()) return

    try {
      const res = await fetch('/api/friends/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, friendId: newFriendId })
      })

      if (res.ok) {
        const friendsRes = await fetch(`/api/friends/${userId}`)
        setFriends(await friendsRes.json())
        setNewFriendId("")
        setShowAddInput(false)
      } else {
        const data = await res.json();
        alert(`❌ 친구 추가 실패: ${data.error || '알 수 없는 오류'}`);
      }
    } catch (e) {
      console.error(e)
      alert('❌ 서버 연결 오류');
    }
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
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#f3e3c2] flex items-center justify-center">
            <span className="text-xs">{userId.charAt(0).toUpperCase()}</span>
          </div>
          <span className="text-xl font-bold text-[#191919]">{userId}</span>
        </div>
        <div className="flex items-center gap-5">
          <button onClick={onLogout} aria-label="Logout">
            <LogOut className="w-5 h-5 text-[#191919]" />
          </button>
          <button onClick={() => setShowAddInput(!showAddInput)}>
            <UserPlus className="w-5 h-5 text-[#191919]" />
          </button>
          <Gift className="w-5 h-5 text-[#191919]" />
          <Settings className="w-5 h-5 text-[#191919]" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 px-4 py-2">
        <button className="px-4 py-1.5 bg-[#191919] text-[#ffffff] rounded-full text-sm font-medium">친구</button>
        <button className="px-4 py-1.5 bg-[#ffffff] text-[#191919] border border-[#d9d9d9] rounded-full text-sm font-medium">
          소식
        </button>
      </div>

      {/* Add Friend Input */}
      {showAddInput && (
        <div className="px-4 py-3 bg-[#f5f5f5]">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="친구 ID 입력"
              value={newFriendId}
              onChange={(e) => setNewFriendId(e.target.value)}
              className="flex-1 px-3 py-2 bg-white rounded-md text-sm outline-none"
            />
            <button onClick={handleAddFriend} className="px-4 py-2 bg-[#fee500] text-[#191919] rounded-md text-sm font-medium">
              추가
            </button>
            <button onClick={() => setShowAddInput(false)} className="px-4 py-2 bg-white text-[#191919] rounded-md text-sm">
              취소
            </button>
          </div>
        </div>
      )}

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto pb-20">
        {/* Updated Friends Section */}
        <div className="px-4 py-3">
          <p className="text-xs text-[#767676] mb-3">내 친구 {friends.length}</p>
          <div className="flex items-center gap-4 overflow-x-auto pb-2">
            {friends.map((friend) => (
              <div
                key={friend.id}
                className="flex flex-col items-center min-w-[50px] cursor-pointer"
                onClick={() => onOpenChat(Number(friend.id) || 0, friend.name)}
              >
                <div className="relative">
                  {friend.hasStory && (
                    <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-[#f4551e] rounded-full"></div>
                  )}
                  <div className="w-12 h-12 rounded-2xl bg-[#d9d9d9]"></div>
                </div>
                <span className="text-xs text-[#191919] mt-1.5">{friend.name}</span>
              </div>
            ))}
            <div className="flex flex-col items-center min-w-[50px]">
              <div className="w-12 h-12 rounded-2xl bg-[#f0f0f0] flex items-center justify-center text-gray-400">+</div>
            </div>
          </div>
        </div>

        <div className="h-[1px] bg-[#f5f5f5] mx-4"></div>

        {/* Birthday Friends Section */}
        <div className="px-4 py-3">
          <p className="text-xs text-[#767676] mb-3">생일인 친구 1</p>

          {/* Birthday Friend */}
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#d9d9d9]"></div>
              <div>
                <div className="flex items-center gap-1">
                  <span className="text-sm font-medium text-[#191919]">프로도</span>
                  <span>🎂</span>
                </div>
                <span className="text-xs text-[#767676]">오늘</span>
              </div>
            </div>
            <button className="px-3 py-1.5 border border-[#d9d9d9] rounded-full text-sm text-[#191919]">
              선물하기
            </button>
          </div>

          {/* Birthday Banner */}
          <div className="flex items-center justify-between py-3 mt-1">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#f5f5f5]"></div>
              <span className="text-sm text-[#191919]">친구의 생일을 확인해 보세요.</span>
            </div>
            <div className="flex items-center text-[#767676]">
              <span className="text-sm">9</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="h-[1px] bg-[#f5f5f5] mx-4"></div>

        {/* Groups Section */}
        <div className="px-4 py-3">
          <p className="text-xs text-[#767676] mb-3">그룹 {groups.length}</p>

          {groups.map((group) => (
            <div
              key={group.id}
              className="flex items-center justify-between py-3 cursor-pointer"
              onClick={() => onNavigate("group-detail", group.name)}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: group.color }}
                >
                  <Hash className="w-6 h-6 text-[#ffffff]" />
                </div>
                <span className="text-sm font-medium text-[#191919]">{group.name}</span>
              </div>
              <div className="flex items-center text-[#767676]">
                <span className="text-sm">{group.count}</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          ))}

          {groups.length === 0 && (
            <p className="text-sm text-gray-400 py-4 text-center">태그된 그룹이 없습니다.</p>
          )}
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="absolute bottom-0 left-0 right-0 bg-[#ffffff] border-t border-[#f5f5f5]">
        <div className="flex items-center justify-around py-2 px-4">
          <button className="flex flex-col items-center p-2">
            <User className="w-6 h-6 text-[#191919]" />
          </button>
          <button className="flex flex-col items-center p-2" onClick={() => onNavigate("chat-list")}>
            <MessageCircle className="w-6 h-6 text-[#767676]" />
          </button>
          <button className="flex flex-col items-center p-2">
            <Play className="w-6 h-6 text-[#767676]" />
          </button>
          <button className="flex flex-col items-center p-2">
            <Bell className="w-6 h-6 text-[#767676]" />
          </button>
          <button className="flex flex-col items-center p-2">
            <MoreHorizontal className="w-6 h-6 text-[#767676]" />
          </button>
        </div>
        {/* Home Indicator */}
        <div className="flex justify-center pb-2">
          <div className="w-32 h-1 bg-[#191919] rounded-full"></div>
        </div>
      </div>
    </div>
  )
}
