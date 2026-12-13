'use client'

import { useEffect, useState } from 'react'
import { getSupabaseClient } from '@/lib/supabase/client'

export default function AuthCallbackPage() {
  const [message, setMessage] = useState('メール確認リンクを処理しています…')
  const supabase = getSupabaseClient()

  useEffect(() => {
    let active = true
    const code = new URLSearchParams(window.location.search).get('code')

    if (!supabase) {
      setMessage('Supabaseの接続設定を読み込めません。')
      return () => { active = false }
    }
    if (!code) {
      window.location.replace('/')
      return () => { active = false }
    }

    void supabase.auth.exchangeCodeForSession(code).then(({ error }) => {
      if (!active) return
      if (error) {
        setMessage('確認リンクを処理できませんでした。リンクの有効期限をご確認ください。')
        return
      }
      window.location.replace('/')
    }).catch(() => {
      if (active) setMessage('確認リンクを処理できませんでした。時間をおいてもう一度お試しください。')
    })

    return () => { active = false }
  }, [supabase])

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 text-foreground">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <p className="text-sm font-semibold text-primary">STUDYLOG</p>
        <p role="status" className="mt-3 text-sm leading-relaxed text-muted-foreground">{message}</p>
      </div>
    </main>
  )
}
