"use client"

import { useState } from "react"
import { Users } from 'lucide-react'

interface LoginScreenProps {
    onLogin: (name: string) => void
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
    const [inputName, setInputName] = useState("")

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault()
        if (inputName.trim()) {
            onLogin(inputName.trim())
        }
    }

    return (
        <div className="flex justify-center items-center h-screen bg-[#FEE500] text-[#333]">
            <div className="text-center w-full max-w-[400px] p-5">
                <div className="mb-10 flex justify-center">
                    <svg viewBox="0 0 100 100" width="80" height="80">
                        <path d="M50 10C27.9 10 10 25.5 10 44.5c0 12.3 7.6 23 19 29.4-.8 3.3-3.1 11.6-3.6 13.5-.6 2.4 1 3.4 2.6 2.2a99.4 99.4 0 0 0 13.5-9.3c2.7.4 5.5.6 8.3.6 22.1 0 40-15.5 40-34.5S72.1 10 50 10z" fill="#3A1D1D" />
                    </svg>
                </div>

                <div className="login-form-box">
                    <form onSubmit={handleLogin} className="flex flex-col">
                        <input
                            type="text"
                            className="w-full p-4 border border-[#e2e2e2] text-[15px] bg-white text-black rounded-sm focus:outline-none focus:border-[#333] border-b-[#ddd]"
                            placeholder="카카오계정 (이메일 또는 전화번호)"
                            value={inputName}
                            onChange={(e) => setInputName(e.target.value)}
                            autoFocus
                        />

                        <button
                            type="submit"
                            className="mt-5 w-full p-4 bg-[#423630] text-white border-none text-[15px] cursor-pointer rounded-sm hover:bg-[#2e2521] transition-colors"
                        >
                            로그인
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}
