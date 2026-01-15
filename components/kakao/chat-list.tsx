"use client"

import React from "react"
import { Search, MessageSquarePlus, Settings, MessageCircle, Play, Bell, MoreHorizontal, User } from "lucide-react"
import type { Screen } from "@/app/page"

interface ChatListProps {
  onNavigate: (screen: Screen, group?: string, fromFolderIcon?: boolean) => void
  onOpenChat: (chatId: number, chatName: string) => void
  userId: string
}

interface Chat {
  id: string
  name: string
  lastMessage: string
  time: string
  unread: number
}

export default function ChatList({ onNavigate, onOpenChat, userId }: ChatListProps) {
  const [chats, setChats] = React.useState<Chat[]>([])

  React.useEffect(() => {
    if (!userId) return;

    // Fetch friends and their chat history
    const fetchChats = async () => {
      try {
        const friendsRes = await fetch(`/api/friends/${userId}`);
        const friends = await friendsRes.json();

        // For each friend, get the last message
        const chatPromises = friends.map(async (friend: any) => {
          try {
            const chatRes = await fetch(`/api/chats/${userId}/${friend.id}`);
            const messages = await chatRes.json();

            const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;

            return {
              id: friend.id,
              name: friend.name,
              lastMessage: lastMessage ? lastMessage.text : "대화 내역이 없습니다",
              time: lastMessage ? formatTime(lastMessage.timestamp) : "",
              unread: 0 // Could be calculated based on read status
            };
          } catch (e) {
            return {
              id: friend.id,
              name: friend.name,
              lastMessage: "대화 내역이 없습니다",
              time: "",
              unread: 0
            };
          }
        });

        const chatList = await Promise.all(chatPromises);
        // Filter out chats with no messages and sort by most recent
        const activeChats = chatList.filter(chat => chat.lastMessage !== "대화 내역이 없습니다");
        setChats(activeChats);
      } catch (e) {
        console.error("Failed to fetch chats", e);
      }
    };

    fetchChats();
  }, [userId]);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const period = hours >= 12 ? '오후' : '오전';
    const displayHours = hours % 12 || 12;
    return `${period} ${displayHours}:${minutes.toString().padStart(2, '0')}`;
  };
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
        <span className="text-xl font-bold text-[#191919]">채팅</span>
        <div className="flex items-center gap-5">
          <Search className="w-5 h-5 text-[#191919]" />
          <MessageSquarePlus className="w-5 h-5 text-[#191919]" />
          <Settings className="w-5 h-5 text-[#191919]" />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 px-4 py-2">
        <button className="px-4 py-1.5 bg-[#191919] text-[#ffffff] rounded-full text-sm font-medium">전체</button>
        <button className="flex items-center gap-1 px-3 py-1.5 bg-[#ffffff] border border-[#d9d9d9] rounded-full text-sm">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#191919">
            <path d="M4 4h14c1.1 0 2 .9 2 2v10c0 1.1-.9 2-2 2H6l-4 4V6c0-1.1.9-2 2-2z" />
          </svg>
        </button>
        <button className="px-4 py-1.5 bg-[#ffffff] border border-[#d9d9d9] rounded-full text-sm font-medium text-[#191919]">
          ChatGPT
        </button>
        <button
          className="p-1.5 bg-[#ffffff] border border-[#d9d9d9] rounded-full"
          onClick={() => onNavigate("folder-management", undefined, true)}
        >
          <svg
            className="w-4 h-4 text-[#191919]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <line x1="4" y1="6" x2="20" y2="6" />
            <line x1="4" y1="12" x2="14" y2="12" />
            <line x1="4" y1="18" x2="14" y2="18" />
            <line x1="18" y1="14" x2="18" y2="20" />
            <line x1="15" y1="17" x2="21" y2="17" />
          </svg>
        </button>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto pb-20">
        {chats.map((chat) => (
          <div
            key={chat.id}
            className="flex items-center justify-between px-4 py-3 active:bg-[#f5f5f5] cursor-pointer"
            onClick={() => onOpenChat(0, chat.name)}
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#d9d9d9]"></div>
              <div>
                <span className="text-sm font-medium text-[#191919]">{chat.name}</span>
                <p className="text-xs text-[#767676] mt-0.5 truncate max-w-[200px]">{chat.lastMessage}</p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-xs text-[#767676]">{chat.time}</span>
              {chat.unread > 0 && (
                <span className="bg-[#f4551e] text-[#ffffff] text-[10px] px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {chat.unread}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Navigation */}
      <div className="absolute bottom-0 left-0 right-0 bg-[#ffffff] border-t border-[#f5f5f5]">
        <div className="flex items-center justify-around py-2 px-4">
          <button className="flex flex-col items-center p-2" onClick={() => onNavigate("friends")}>
            <User className="w-6 h-6 text-[#767676]" />
          </button>
          <button className="flex flex-col items-center p-2">
            <MessageCircle className="w-6 h-6 text-[#191919]" />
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
        <div className="flex justify-center pb-2">
          <div className="w-32 h-1 bg-[#191919] rounded-full"></div>
        </div>
      </div>
    </div>
  )
}
