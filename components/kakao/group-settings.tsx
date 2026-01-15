"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight, Bell, Users, Palette, Trash2, Lock, Clock } from "lucide-react"
import type { Screen } from "@/app/page"

interface GroupSettingsProps {
  groupName: string
  onNavigate: (screen: Screen, group?: string) => void
}

export default function GroupSettings({ groupName, onNavigate }: GroupSettingsProps) {
  const [notificationEnabled, setNotificationEnabled] = useState(true)
  const [scheduleEnabled, setScheduleEnabled] = useState(false)
  const [startTime, setStartTime] = useState("22:00")
  const [endTime, setEndTime] = useState("08:00")
  const [chatLockEnabled, setChatLockEnabled] = useState(false)

  // Load saved settings from localStorage
  useEffect(() => {
    const savedLock = localStorage.getItem(`lock_${groupName}`)
    if (savedLock) setChatLockEnabled(JSON.parse(savedLock))

    const savedSchedule = localStorage.getItem(`schedule_${groupName}`)
    if (savedSchedule) {
      const schedule = JSON.parse(savedSchedule)
      setScheduleEnabled(schedule.enabled)
      setStartTime(schedule.startTime)
      setEndTime(schedule.endTime)
    }
  }, [groupName])

  const toggleLock = () => {
    const newState = !chatLockEnabled
    setChatLockEnabled(newState)
    localStorage.setItem(`lock_${groupName}`, JSON.stringify(newState))
  }

  // Save schedule settings to localStorage
  const updateSchedule = (enabled: boolean, start: string, end: string) => {
    localStorage.setItem(`schedule_${groupName}`, JSON.stringify({
      enabled,
      startTime: start,
      endTime: end
    }))
  }

  const toggleSchedule = () => {
    const newState = !scheduleEnabled
    setScheduleEnabled(newState)
    updateSchedule(newState, startTime, endTime)
  }

  const handleStartTimeChange = (value: string) => {
    setStartTime(value)
    updateSchedule(scheduleEnabled, value, endTime)
  }

  const handleEndTimeChange = (value: string) => {
    setEndTime(value)
    updateSchedule(scheduleEnabled, startTime, value)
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
        <button onClick={() => onNavigate("group-detail", groupName)} className="p-1">
          <ChevronLeft className="w-6 h-6 text-[#191919]" />
        </button>
        <span className="text-lg font-semibold text-[#191919]">그룹 설정</span>
        <div className="w-6"></div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Group Name Section */}
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <span className="text-base font-medium text-[#191919]">{groupName}</span>
            <button className="px-3 py-1.5 border border-[#d9d9d9] rounded-md text-sm text-[#191919]">편집</button>
          </div>
        </div>

        <div className="h-2 bg-[#f5f5f5]"></div>

        <div className="px-4 py-3">
          <span className="text-xs text-[#767676]">알림 설정</span>
        </div>

        <div className="px-4">
          {/* 그룹 전체 알림 */}
          <div className="flex items-center justify-between py-4 border-b border-[#f5f5f5]">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-[#767676]" />
              <div className="flex flex-col">
                <span className="text-[15px] text-[#191919]">그룹 전체 알림</span>
                <span className="text-xs text-[#767676]">
                  {notificationEnabled ? "그룹 친구들의 소식을 받습니다" : "알림이 꺼져 있습니다"}
                </span>
              </div>
            </div>
            <button
              onClick={() => setNotificationEnabled(!notificationEnabled)}
              className={`w-12 h-7 rounded-full transition-colors duration-200 ${notificationEnabled ? "bg-[#f4551e]" : "bg-[#d9d9d9]"
                }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${notificationEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
              ></div>
            </button>
          </div>

          <div className="py-4 border-b border-[#f5f5f5]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-[#767676]" />
                <div className="flex flex-col">
                  <span className="text-[15px] text-[#191919]">알림 예약 설정</span>
                  <span className="text-xs text-[#767676]">
                    {scheduleEnabled ? `${startTime} ~ ${endTime} 알림 끔` : "예약 설정이 꺼져 있습니다"}
                  </span>
                </div>
              </div>
              <button
                onClick={toggleSchedule}
                className={`w-12 h-7 rounded-full transition-colors duration-200 ${scheduleEnabled ? "bg-[#f4551e]" : "bg-[#d9d9d9]"
                  }`}
              >
                <div
                  className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${scheduleEnabled ? "translate-x-6" : "translate-x-1"
                    }`}
                ></div>
              </button>
            </div>

            {/* 시간 설정 UI */}
            {scheduleEnabled && (
              <div className="mt-4 ml-8 flex items-center gap-3">
                <div className="flex flex-col">
                  <span className="text-xs text-[#767676] mb-1">시작 시간</span>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => handleStartTimeChange(e.target.value)}
                    className="px-3 py-2 border border-[#d9d9d9] rounded-lg text-sm text-[#191919] bg-[#f9f9fa]"
                  />
                </div>
                <span className="text-[#767676] mt-5">~</span>
                <div className="flex flex-col">
                  <span className="text-xs text-[#767676] mb-1">종료 시간</span>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => handleEndTimeChange(e.target.value)}
                    className="px-3 py-2 border border-[#d9d9d9] rounded-lg text-sm text-[#191919] bg-[#f9f9fa]"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <Lock className="w-5 h-5 text-[#767676]" />
              <div className="flex flex-col">
                <span className="text-[15px] text-[#191919]">채팅방 잠금</span>
                <span className="text-xs text-[#767676]">
                  {chatLockEnabled ? "메시지 입력 및 전송이 제한됩니다" : "채팅방이 열려 있습니다"}
                </span>
              </div>
            </div>
            <button
              onClick={toggleLock}
              className={`w-12 h-7 rounded-full transition-colors duration-200 ${chatLockEnabled ? "bg-[#f4551e]" : "bg-[#d9d9d9]"
                }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${chatLockEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
              ></div>
            </button>
          </div>
        </div>

        <div className="h-2 bg-[#f5f5f5]"></div>

        <div className="px-4 py-3">
          <span className="text-xs text-[#767676]">그룹 관리</span>
        </div>

        <div className="px-4">
          {/* Member Management */}
          <button className="flex items-center justify-between w-full py-4 border-b border-[#f5f5f5]">
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-[#767676]" />
              <span className="text-[15px] text-[#191919]">멤버 관리</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-[#767676]">128명</span>
              <ChevronRight className="w-5 h-5 text-[#c2c2c2]" />
            </div>
          </button>

          {/* Group Color/Theme */}
          <button className="flex items-center justify-between w-full py-4">
            <div className="flex items-center gap-3">
              <Palette className="w-5 h-5 text-[#767676]" />
              <span className="text-[15px] text-[#191919]">그룹 색상</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-[#d2e3f8]"></div>
              <ChevronRight className="w-5 h-5 text-[#c2c2c2]" />
            </div>
          </button>
        </div>

        <div className="h-2 bg-[#f5f5f5]"></div>

        <div className="px-4 py-3">
          <span className="text-xs text-[#767676]">기타</span>
        </div>

        <div className="px-4 pb-8">
          {/* Delete Group */}
          <button className="flex items-center justify-between w-full py-4">
            <div className="flex items-center gap-3">
              <Trash2 className="w-5 h-5 text-[#f4551e]" />
              <span className="text-[15px] text-[#f4551e]">그룹 삭제</span>
            </div>
            <ChevronRight className="w-5 h-5 text-[#c2c2c2]" />
          </button>
        </div>
      </div>
    </div>
  )
}
