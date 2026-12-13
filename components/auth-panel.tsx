'use client'

import { useState, type FormEvent } from 'react'
import { getSupabaseClient } from '@/lib/supabase/client'

export function AuthPanel() {
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    const supabase = getSupabaseClient()
    if (!supabase) {
      setError('Supabaseの接続設定を読み込めません。環境変数を確認してください。')
      return
    }

    setIsSubmitting(true)
    try {
      if (mode === 'sign-in') {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
        if (authError) {
          setError(authError.message.toLowerCase().includes('email not confirmed')
            ? '確認メールのリンクを開いてから、もう一度お試しください。'
            : 'サインインできませんでした。メールアドレスとパスワードをご確認ください。')
        }
      } else {
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`,
          },
        })
        if (authError) {
          setError('アカウントを作成できませんでした。入力内容をご確認ください。')
        } else if (!data.session) {
          setMessage('確認メールを送信しました。メール内のリンクを開いてください。')
        }
      }
    } catch {
      setError('接続に失敗しました。時間をおいてもう一度お試しください。')
    } finally {
      setIsSubmitting(false)
    }
  }

  const isSignIn = mode === 'sign-in'

  return (
    <section className="mx-auto mt-8 w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <div className="mb-6">
        <p className="text-sm font-semibold text-primary">STUDYLOG ACCOUNT</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">{isSignIn ? '学習記録にサインイン' : 'アカウントを作成'}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{isSignIn ? 'メールアドレスとパスワードを入力してください。' : '作成したアカウントで学習記録を管理できます。'}</p>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm font-medium" htmlFor="auth-email">メールアドレス
          <input id="auth-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium" htmlFor="auth-password">パスワード
          <input id="auth-password" type="password" autoComplete={isSignIn ? 'current-password' : 'new-password'} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </label>
        {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
        {message && <p role="status" className="text-sm leading-relaxed text-muted-foreground">{message}</p>}
        <button type="submit" disabled={isSubmitting} className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60">
          {isSubmitting ? '処理中…' : isSignIn ? 'サインイン' : 'アカウントを作成'}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-muted-foreground">
        {isSignIn ? 'アカウントをお持ちでない場合' : 'すでにアカウントをお持ちの場合'}{' '}
        <button type="button" onClick={() => { setMode(isSignIn ? 'sign-up' : 'sign-in'); setError(''); setMessage('') }} className="font-semibold text-primary underline-offset-4 hover:underline">
          {isSignIn ? '新規登録' : 'サインイン'}
        </button>
      </p>
    </section>
  )
}
