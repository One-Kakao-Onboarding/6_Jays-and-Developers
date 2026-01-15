"use client"

import { useState } from "react"
import { ChevronLeft, X, Search, Check, Pin } from "lucide-react"
import type { Screen } from "@/app/page"

interface ChatRoomSelectionProps {
  folderName: string
  onNavigate: (screen: Screen, group?: string) => void
}

const chatRooms = [
  {
    id: 1,
    name: "춘식이의 고구마탐험",
    memberCount: 4,
    pinned: true,
    lastMessage: "고구마 찾았다!",
    profileImages: ["/family1.jpg", "/family2.jpg", "/family3.jpg"],
  },
  {
    id: 2,
    name: "제이지와 칭구들",
    pinned: true,
    lastMessage: "오늘 뭐해?",
    profileImages: ["/kakao-ai-campus-logo.jpg"],
  },
  {
    id: 3,
    name: "해커톤 6조",
    memberCount: 4,
    lastMessage: "이모티콘을 보냈습니다.",
    profileImages: ["/hackathon1.jpg", "/hackathon2.jpg", "/hackathon3.jpg", "/hackathon4.jpg"],
  },
  {
    id: 4,
    name: "카카오온보딩 8조",
    memberCount: 8,
    lastMessage: "이모티콘을 보냈습니다.",
    profileImages: ["/onboarding1.jpg", "/onboarding2.jpg", "/onboarding3.jpg", "/onboarding4.jpg"],
  },
  {
    id: 5,
    name: "라이언 집사모임",
    lastMessage: "오늘 간식 뭐 줬어?",
    profileImages: ["/woman-profile.png"],
  },
  {
    id: 6,
    name: "어피치 덕후방",
    memberCount: 127,
    lastMessage: "신상 굿즈 나왔대!",
    profileImages: ["/design1.jpg", "/design2.jpg", "/design3.jpg", "/placeholder.svg?height=40&width=40"],
  },
  {
    id: 7,
    name: "무지와 콘 팬클럽",
    memberCount: 89,
    lastMessage: "무지 너무 귀여워",
    profileImages: ["/muzi-character.jpg"],
  },
  {
    id: 8,
    name: "네오 스타일링 연구소",
    memberCount: 15,
    lastMessage: "오늘의 코디 공유합니다",
    profileImages: ["/neo-kakao-character.jpg"],
  },
]

export default function ChatRoomSelection({ folderName, onNavigate }: ChatRoomSelectionProps) {
  const [selectedRooms, setSelectedRooms] = useState<number[]>([3, 4])

  const toggleRoom = (id: number) => {
    setSelectedRooms((prev) => (prev.includes(id) ? prev.filter((roomId) => roomId !== id) : [...prev, id]))
  }

  const selectedRoomData = chatRooms.filter((room) => selectedRooms.includes(room.id))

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
        <button onClick={() => onNavigate("folder-management")}>
          <ChevronLeft className="w-6 h-6 text-[#191919]" />
        </button>
        <span className="text-base font-semibold text-[#191919]">채팅방 선택</span>
        <button className="text-sm text-[#191919]" onClick={() => onNavigate("folder-management")}>
          완료
        </button>
      </div>

      {selectedRoomData.length > 0 && (
        <div className="px-4 py-2 border-b border-[#f5f5f5]">
          <div className="flex items-start gap-3 overflow-x-auto pb-2">
            {selectedRoomData.map((room) => (
              <div key={room.id} className="relative flex-shrink-0 flex flex-col items-center w-14">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-[#d9d9d9] overflow-hidden">
                    {room.profileImages.length > 1 ? (
                      <div className="grid grid-cols-2 w-full h-full">
                        {room.profileImages.slice(0, 4).map((img, idx) => (
                          <img
                            key={idx}
                            src={img || "/placeholder.svg"}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ))}
                      </div>
                    ) : (
                      <img
                        src={room.profileImages[0] || "/placeholder.svg"}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <button
                    className="absolute -top-1 -right-1 w-5 h-5 bg-[#767676] rounded-full flex items-center justify-center"
                    onClick={() => toggleRoom(room.id)}
                  >
                    <X className="w-3 h-3 text-[#ffffff]" />
                  </button>
                </div>
                {/* Room name below profile */}
                <span className="text-[10px] text-[#767676] mt-1 text-center w-full truncate">
                  {room.name.length > 6 ? room.name.slice(0, 6) + "..." : room.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="px-4 py-3">
        <div className="flex items-center gap-2 px-3 py-2.5 bg-[#f5f5f5] rounded-lg">
          <Search className="w-4 h-4 text-[#767676]" />
          <input
            type="text"
            placeholder="채팅방 이름, 참여자 검색"
            className="flex-1 bg-transparent text-sm text-[#191919] placeholder-[#767676] outline-none"
          />
        </div>
      </div>

      {/* Chat Room List */}
      <div className="flex-1 overflow-y-auto">
        {chatRooms.map((room) => (
          <div
            key={room.id}
            className="flex items-center justify-between px-4 py-3 active:bg-[#f5f5f5]"
            onClick={() => toggleRoom(room.id)}
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {/* Profile Image */}
              <div className="w-12 h-12 rounded-full bg-[#d9d9d9] overflow-hidden flex-shrink-0">
                {room.profileImages.length > 1 ? (
                  <div className="grid grid-cols-2 w-full h-full">
                    {room.profileImages.slice(0, 4).map((img, idx) => (
                      <img key={idx} src={img || "/placeholder.svg"} alt="" className="w-full h-full object-cover" />
                    ))}
                  </div>
                ) : (
                  <img
                    src={room.profileImages[0] || "/placeholder.svg"}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              {/* Room Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <span className="text-sm font-medium text-[#191919] truncate">{room.name}</span>
                  {room.memberCount && <span className="text-sm text-[#767676]">{room.memberCount}</span>}
                  {room.pinned && <Pin className="w-3 h-3 text-[#767676] rotate-45" />}
                </div>
                <p className="text-xs text-[#767676] truncate mt-0.5">{room.lastMessage}</p>
              </div>
            </div>

            {/* Checkbox */}
            <div
              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                selectedRooms.includes(room.id) ? "bg-[#fae100] border-[#fae100]" : "border-[#d9d9d9]"
              }`}
            >
              {selectedRooms.includes(room.id) && <Check className="w-4 h-4 text-[#191919]" />}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
