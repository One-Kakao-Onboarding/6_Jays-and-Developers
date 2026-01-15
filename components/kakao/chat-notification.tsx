"use client"

import { useEffect, useState } from "react"
import { X } from "lucide-react"

interface Toast {
    id: number
    senderName: string
    message: string
}

interface ChatNotificationProps {
    userId: string
    currentChatName: string | null
    onToastClick: (senderName: string) => void
}

// Helper function to check if current time is within the scheduled quiet hours
const isInQuietHours = (startTime: string, endTime: string): boolean => {
    const now = new Date()
    const currentMinutes = now.getHours() * 60 + now.getMinutes()

    const [startHour, startMin] = startTime.split(':').map(Number)
    const [endHour, endMin] = endTime.split(':').map(Number)

    const startMinutes = startHour * 60 + startMin
    const endMinutes = endHour * 60 + endMin

    // Handle overnight ranges (e.g., 22:00 ~ 08:00)
    if (startMinutes > endMinutes) {
        // Quiet hours span midnight
        return currentMinutes >= startMinutes || currentMinutes <= endMinutes
    } else {
        // Normal range within same day
        return currentMinutes >= startMinutes && currentMinutes <= endMinutes
    }
}

// Check if notification should be blocked for this sender
const shouldBlockNotification = async (userId: string, senderName: string): Promise<boolean> => {
    try {
        // Fetch friends to get sender's tags
        const res = await fetch(`/api/friends/${userId}`)
        const friends = await res.json()
        const sender = friends.find((f: any) => f.name === senderName || f.id === senderName)

        if (sender && sender.tags) {
            // Check each tag's schedule settings
            for (const tag of sender.tags) {
                const scheduleData = localStorage.getItem(`schedule_${tag}`)
                if (scheduleData) {
                    const schedule = JSON.parse(scheduleData)
                    if (schedule.enabled && isInQuietHours(schedule.startTime, schedule.endTime)) {
                        console.log(`Notification blocked: ${senderName} is in group "${tag}" with quiet hours ${schedule.startTime}~${schedule.endTime}`)
                        return true
                    }
                }
            }
        }
    } catch (err) {
        console.error("Failed to check notification schedule", err)
    }
    return false
}

export default function ChatNotification({ userId, currentChatName, onToastClick }: ChatNotificationProps) {
    const [toasts, setToasts] = useState<Toast[]>([])

    useEffect(() => {
        if (!userId) return

        // Dynamic import socket.io-client
        import("socket.io-client").then(({ io }) => {
            const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000")

            socket.on("connect", () => {
                console.log("Global notification socket connected:", socket.id)
                // Register this user for global notifications
                socket.emit("registerUser", { userId })
            })

            socket.on("globalMessage", async (data: { senderId: string; senderName: string; text: string; receiverId: string }) => {
                // Only show notification if:
                // 1. The message is for this user
                // 2. The user is NOT in the chat room with the sender
                // 3. The sender's group is NOT in quiet hours
                if (data.receiverId === userId && data.senderName !== currentChatName) {
                    // Check if notification should be blocked due to quiet hours
                    const shouldBlock = await shouldBlockNotification(userId, data.senderName || data.senderId)
                    if (shouldBlock) {
                        return // Don't show notification
                    }

                    const newToast: Toast = {
                        id: Date.now(),
                        senderName: data.senderName || data.senderId,
                        message: data.text.length > 30 ? data.text.substring(0, 30) + "..." : data.text
                    }

                    setToasts(prev => [...prev, newToast])

                    // Auto-remove after 4 seconds
                    setTimeout(() => {
                        setToasts(prev => prev.filter(t => t.id !== newToast.id))
                    }, 4000)
                }
            })

            return () => {
                socket.disconnect()
            }
        })
    }, [userId, currentChatName])

    const removeToast = (id: number) => {
        setToasts(prev => prev.filter(t => t.id !== id))
    }

    if (toasts.length === 0) return null

    return (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-[90%] max-w-[400px]">
            {toasts.map(toast => (
                <div
                    key={toast.id}
                    className="bg-[#3a3a3a] text-white rounded-xl px-4 py-3 shadow-lg flex items-center gap-3 animate-slide-down cursor-pointer"
                    onClick={() => {
                        removeToast(toast.id)
                        onToastClick(toast.senderName)
                    }}
                >
                    <div className="w-10 h-10 rounded-full bg-[#fee500] flex items-center justify-center text-[#191919] font-bold">
                        {toast.senderName.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm">{toast.senderName}</div>
                        <div className="text-xs text-gray-300 truncate">{toast.message}</div>
                    </div>
                    <button
                        onClick={(e) => {
                            e.stopPropagation()
                            removeToast(toast.id)
                        }}
                        className="p-1 hover:bg-white/10 rounded-full"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            ))}
        </div>
    )
}
