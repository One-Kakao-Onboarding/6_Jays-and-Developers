"use client"

import { useState, useEffect } from "react"
import FriendsMain from "@/components/kakao/friends-main"
import GroupDetail from "@/components/kakao/group-detail"
import GroupSettings from "@/components/kakao/group-settings"
import ChatList from "@/components/kakao/chat-list"
import FolderManagement from "@/components/kakao/folder-management"
import ChatRoomSelection from "@/components/kakao/chat-room-selection"
import AiMessageType from "@/components/kakao/ai-message-type"
import AiMessagePreview from "@/components/kakao/ai-message-preview"
import ChatRoom from "@/components/kakao/chat-room"
import LoginScreen from "@/components/kakao/login-screen"
import ChatNotification from "@/components/kakao/chat-notification"

export type Screen =
  | "login"
  | "friends"
  | "group-detail"
  | "group-settings"
  | "chat-list"
  | "folder-management"
  | "chat-room-selection"
  | "ai-message-type"
  | "ai-message-preview"
  | "chat-room"

interface ChatInfo {
  id: number
  name: string
}

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("login")
  const [selectedGroup, setSelectedGroup] = useState<string>("회사")
  const [selectedFolder, setSelectedFolder] = useState<string>("")
  const [showAiHighlight, setShowAiHighlight] = useState(false)
  const [selectedMessageType, setSelectedMessageType] = useState<string>("")
  const [selectedChat, setSelectedChat] = useState<ChatInfo>({ id: 0, name: "" })
  const [userId, setUserId] = useState<string>("")

  useEffect(() => {
    // Check local storage for persistent login
    const savedUser = localStorage.getItem("kakao_user_id")
    if (savedUser) {
      setUserId(savedUser)
      setCurrentScreen("friends")
    }
  }, [])

  const handleLogin = async (name: string) => {
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: name })
      });
      const data = await res.json();
      if (data.id) {
        setUserId(data.id);
        localStorage.setItem("kakao_user_id", data.id);
        setCurrentScreen("friends");
      }
    } catch (e) {
      console.error("Login failed", e);
      alert("로그인 실패 (서버 연결 확인)");
    }
  }

  const navigateTo = (screen: Screen, group?: string, fromFolderIcon?: boolean) => {
    if (group) {
      setSelectedGroup(group)
      setSelectedFolder(group)
    }
    if (fromFolderIcon) {
      setShowAiHighlight(true)
    } else {
      setShowAiHighlight(false)
    }
    setCurrentScreen(screen)
  }

  const handleOpenChat = (chatId: number, chatName: string) => {
    setSelectedChat({ id: chatId, name: chatName })
    setCurrentScreen("chat-room")
  }

  const handleMessageTypeSelect = (type: string) => {
    setSelectedMessageType(type)
    setCurrentScreen("ai-message-preview")
  }

  // Handle logout
  const handleLogout = () => {
    setUserId("")
    localStorage.removeItem("kakao_user_id")
    setCurrentScreen("login")
  }

  // Handle notification click - navigate to chat
  const handleNotificationClick = (senderName: string) => {
    setSelectedChat({ id: 0, name: senderName })
    setCurrentScreen("chat-room")
  }

  // Get current chat name (null if not in chat room)
  const currentChatName = currentScreen === "chat-room" ? selectedChat.name : null

  return (
    <div className="min-h-screen bg-[#ffffff]">
      {/* Global Notification Component */}
      {userId && (
        <ChatNotification
          userId={userId}
          currentChatName={currentChatName}
          onToastClick={handleNotificationClick}
        />
      )}

      <div className="w-full max-w-[480px] mx-auto bg-white min-h-screen shadow-xl relative overflow-hidden">
        {currentScreen === "login" && <LoginScreen onLogin={handleLogin} />}
        {currentScreen === "friends" && <FriendsMain onNavigate={navigateTo} userId={userId} onOpenChat={handleOpenChat} onLogout={handleLogout} />}
        {currentScreen === "group-detail" && <GroupDetail groupName={selectedGroup} onNavigate={navigateTo} userId={userId} />}
        {currentScreen === "group-settings" && <GroupSettings groupName={selectedGroup} onNavigate={navigateTo} />}
        {currentScreen === "chat-list" && <ChatList onNavigate={navigateTo} onOpenChat={handleOpenChat} userId={userId} />}
        {currentScreen === "folder-management" && (
          <FolderManagement onNavigate={navigateTo} showAiHighlight={showAiHighlight} />
        )}
        {currentScreen === "chat-room-selection" && (
          <ChatRoomSelection folderName={selectedFolder} onNavigate={navigateTo} />
        )}
        {currentScreen === "ai-message-type" && (
          <AiMessageType groupName={selectedGroup} onNavigate={navigateTo} onSelectType={handleMessageTypeSelect} />
        )}
        {currentScreen === "ai-message-preview" && (
          <AiMessagePreview groupName={selectedGroup} messageType={selectedMessageType} onNavigate={navigateTo} userId={userId} />
        )}
        {currentScreen === "chat-room" && (
          <ChatRoom chatId={selectedChat.id} chatName={selectedChat.name} onNavigate={navigateTo} userId={userId} />
        )}
      </div>
    </div>
  )
}
