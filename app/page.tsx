'use client'

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import useSWR from 'swr'
import { BookOpen, CalendarDays, Clock3, FileText, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { AuthPanel } from '@/components/auth-panel'
import { getSupabaseClient } from '@/lib/supabase/client'
import type { StudyRecord, StudyRecordInsert, StudyRecordUpdate } from '@/lib/supabase/database.types'

type RecordDraft = Omit<StudyRecord, 'id' | 'user_id' | 'created_at'>

const today = new Date().toLocaleDateString('sv-SE')
const emptyDraft = (): RecordDraft => ({ title: '', category: 'プログラミング', content: '', study_minutes: 30, study_date: today })
const categories = ['プログラミング', '語学', '資格・検定', '読書', 'その他']

export default function Page() {
  const supabase = getSupabaseClient()
  const [searchKeyword, setSearch] = useState('')
  const [draft, setDraft] = useState<RecordDraft>(emptyDraft)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formError, setFormError] = useState('')
  const [actionError, setActionError] = useState('')
  const [authError, setAuthError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const { data: session, error: sessionError, isLoading: isCheckingSession, mutate: mutateSession } = useSWR<Session | null>(
    supabase ? 'studylog-session' : null,
    async () => {
      const { data, error } = await supabase!.auth.getSession()
      if (error) throw error
      return data.session
    },
    { shouldRetryOnError: false },
  )

  useEffect(() => {
    if (!supabase) return
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void mutateSession(nextSession, { revalidate: false })
    })
    return () => subscription.unsubscribe()
  }, [supabase, mutateSession])

  const recordsKey = session ? ['study-records', session.user.id] as const : null
  const { data: records = [], error: recordsError, isLoading: isLoadingRecords, mutate: mutateRecords } = useSWR<StudyRecord[], Error>(
    recordsKey,
    async () => {
      const { data, error } = await supabase!.from('study_records')
        .select('id, user_id, title, category, content, study_minutes, study_date, created_at')
        .eq('user_id', session!.user.id)
        .order('study_date', { ascending: false })
        .order('created_at', { ascending: false })
      if (error) throw error
      return data
    },
    { shouldRetryOnError: false },
  )

  const filteredRecords = useMemo(() => {
    const keyword = searchKeyword.trim().toLocaleLowerCase()
    return records.filter((record) => !keyword || `${record.title} ${record.category} ${record.content}`.toLocaleLowerCase().includes(keyword))
  }, [records, searchKeyword])

  const totalMinutes = records.reduce((total, record) => total + record.study_minutes, 0)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  function updateDraft<K extends keyof RecordDraft>(key: K, value: RecordDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function resetForm() {
    setDraft(emptyDraft())
    setEditingId(null)
    setFormError('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    setActionError('')
    const title = draft.title.trim()
    const content = draft.content.trim()
    if (!title || !content) {
      setFormError('タイトルと学習内容を入力してください。')
      return
    }
    if (!Number.isInteger(draft.study_minutes) || draft.study_minutes < 1 || draft.study_minutes > 1440) {
      setFormError('学習時間は1〜1440分で入力してください。')
      return
    }
    if (!draft.study_date) {
      setFormError('学習日を入力してください。')
      return
    }
    if (!session || !supabase) return

    setIsSaving(true)
    try {
      if (editingId) {
        const update: StudyRecordUpdate = { ...draft, title, content }
        const { error } = await supabase.from('study_records').update(update)
          .eq('id', editingId)
          .eq('user_id', session.user.id)
        if (error) throw error
      } else {
        const insert: StudyRecordInsert = { ...draft, title, content, user_id: session.user.id }
        const { error } = await supabase.from('study_records').insert(insert)
        if (error) throw error
      }
      await mutateRecords()
      resetForm()
    } catch {
      setActionError('記録を保存できませんでした。接続を確認して、もう一度お試しください。')
    } finally {
      setIsSaving(false)
    }
  }

  function startEditing(record: StudyRecord) {
    setDraft({ title: record.title, category: record.category, content: record.content, study_minutes: record.study_minutes, study_date: record.study_date })
    setEditingId(record.id)
    setFormError('')
    setActionError('')
    document.getElementById('record-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function deleteRecord(id: string) {
    if (!session || !supabase) return
    setActionError('')
    setDeletingId(id)
    try {
      const { error } = await supabase.from('study_records').delete()
        .eq('id', id)
        .eq('user_id', session.user.id)
      if (error) throw error
      await mutateRecords()
      if (editingId === id) resetForm()
    } catch {
      setActionError('記録を削除できませんでした。接続を確認して、もう一度お試しください。')
    } finally {
      setDeletingId(null)
    }
  }

  async function handleSignOut() {
    if (!supabase) return
    setAuthError('')
    const { error } = await supabase.auth.signOut()
    if (error) setAuthError('サインアウトできませんでした。もう一度お試しください。')
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
          <a href="#top" className="flex items-center gap-3" aria-label="StudyLog ホーム">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground"><BookOpen aria-hidden="true" size={21} /></span>
            <span className="text-xl font-bold tracking-tight">StudyLog</span>
          </a>
          {session && <div className="flex items-center gap-3">
            <span className="hidden max-w-48 truncate text-sm text-muted-foreground sm:block">{session.user.email}</span>
            <button type="button" onClick={handleSignOut} className="h-9 rounded-lg border border-border px-3 text-sm font-medium hover:bg-muted">ログアウト</button>
          </div>}
        </div>
      </header>

      <div id="top" className="mx-auto max-w-5xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
        {isCheckingSession ? (
          <p role="status" className="py-16 text-center text-sm text-muted-foreground">サインイン状態を確認しています…</p>
        ) : sessionError ? (
          <div role="alert" className="mx-auto mt-8 max-w-md rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
            Supabaseに接続できませんでした。ページを再読み込みしてください。
          </div>
        ) : !supabase ? (
          <div role="alert" className="mx-auto mt-8 max-w-md rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
            Supabaseの接続設定が見つかりません。環境変数を確認してください。
          </div>
        ) : !session ? (
          <AuthPanel />
        ) : (
          <>
            {authError && <p role="alert" className="mb-4 text-sm font-medium text-destructive">{authError}</p>}
            <section className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-2 text-sm font-semibold text-primary">YOUR LEARNING JOURNAL</p>
                <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">学びを、記録しよう。</h1>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">毎日の積み重ねが、次の一歩につながります。</p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:w-80">
                <div className="rounded-2xl border border-border bg-card p-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground"><FileText size={16} aria-hidden="true" />記録数</div>
                  <p className="mt-2 text-2xl font-bold">{records.length}<span className="ml-1 text-sm font-medium text-muted-foreground">件</span></p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground"><Clock3 size={16} aria-hidden="true" />累計時間</div>
                  <p className="mt-2 text-2xl font-bold">{hours}<span className="ml-1 text-sm font-medium text-muted-foreground">時間</span><span className="ml-2 text-lg">{minutes}<span className="ml-1 text-xs font-medium text-muted-foreground">分</span></span></p>
                </div>
              </div>
            </section>

            <section id="record-form" className="scroll-mt-6 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><Plus size={19} aria-hidden="true" /></span>
                <div>
                  <h2 className="font-semibold">{editingId ? '学習記録を編集' : '学習を記録する'}</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">今日の学びを記録しましょう</p>
                </div>
              </div>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5 text-sm font-medium" htmlFor="title">学習タイトル <span className="sr-only">必須</span>
                    <input id="title" required maxLength={100} value={draft.title} onChange={(event) => updateDraft('title', event.target.value)} placeholder="例：Reactの基礎を学ぶ" className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none transition focus-visible:ring-2 focus-visible:ring-ring" />
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm font-medium" htmlFor="category">カテゴリ
                    <select id="category" value={draft.category} onChange={(event) => updateDraft('category', event.target.value)} className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring">{categories.map((category) => <option key={category}>{category}</option>)}</select>
                  </label>
                </div>
                <label className="flex flex-col gap-1.5 text-sm font-medium" htmlFor="content">学習内容
                  <textarea id="content" required maxLength={1000} rows={3} value={draft.content} onChange={(event) => updateDraft('content', event.target.value)} placeholder="学んだことや気づきを書きましょう" className="resize-y rounded-lg border border-input bg-background px-3 py-2.5 font-normal leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5 text-sm font-medium" htmlFor="minutes">学習時間（分）
                    <input id="minutes" type="number" min={1} max={1440} required value={draft.study_minutes} onChange={(event) => updateDraft('study_minutes', Number(event.target.value))} className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm font-medium" htmlFor="date">学習日
                    <input id="date" type="date" required value={draft.study_date} onChange={(event) => updateDraft('study_date', event.target.value)} className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                  </label>
                </div>
                {(formError || actionError) && <p role="alert" className="text-sm font-medium text-destructive">{formError || actionError}</p>}
                <div className="flex flex-wrap gap-2 pt-1">
                  <button type="submit" disabled={isSaving} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"><Plus size={17} aria-hidden="true" />{isSaving ? '保存中…' : editingId ? '変更を保存' : '記録を追加'}</button>
                  {editingId && <button type="button" onClick={resetForm} className="inline-flex h-11 items-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-foreground hover:bg-muted"><X size={16} aria-hidden="true" />キャンセル</button>}
                </div>
              </form>
            </section>

            <section className="mt-10" aria-labelledby="records-heading">
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 id="records-heading" className="text-xl font-bold">学習記録</h2>
                  <p className="mt-1 text-sm text-muted-foreground">これまでの学びを振り返りましょう</p>
                </div>
                <label className="relative block sm:w-72" htmlFor="search">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={17} aria-hidden="true" />
                  <input id="search" type="search" value={searchKeyword} onChange={(event) => setSearch(event.target.value)} placeholder="キーワードで検索" className="h-11 w-full rounded-lg border border-input bg-card pl-10 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                </label>
              </div>
              {actionError && <p role="alert" className="mb-4 text-sm font-medium text-destructive">{actionError}</p>}
              {recordsError ? (
                <div role="alert" className="rounded-2xl border border-border bg-card px-5 py-10 text-center">
                  <p className="text-sm text-muted-foreground">学習記録を読み込めませんでした。接続を確認してください。</p>
                  <button type="button" onClick={() => void mutateRecords()} className="mt-4 h-10 rounded-lg border border-border px-4 text-sm font-medium hover:bg-muted">再読み込み</button>
                </div>
              ) : isLoadingRecords ? (
                <p role="status" className="rounded-2xl border border-border bg-card px-5 py-10 text-center text-sm text-muted-foreground">学習記録を読み込んでいます…</p>
              ) : filteredRecords.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-14 text-center">
                  <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground"><BookOpen size={22} aria-hidden="true" /></span>
                  <h3 className="mt-4 font-semibold">{searchKeyword ? '一致する記録がありません' : '学習記録はまだありません'}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{searchKeyword ? '別のキーワードで検索してみてください。' : '最初の学習記録を追加してみましょう。'}</p>
                </div>
              ) : (
                <ul className="flex flex-col gap-3">
                  {filteredRecords.map((record) => (
                    <li key={record.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="mb-2 flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-semibold">{record.title}</h3>
                            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">{record.category}</span>
                          </div>
                          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">{record.content}</p>
                          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                            <span className="inline-flex items-center gap-1.5"><Clock3 size={15} aria-hidden="true" />{record.study_minutes}分</span>
                            <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} aria-hidden="true" />{new Date(`${record.study_date}T00:00:00`).toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                          </div>
                        </div>
                        <div className="flex shrink-0 gap-2 border-t border-border pt-3 sm:border-0 sm:pt-0">
                          <button type="button" onClick={() => startEditing(record)} aria-label={`${record.title}を編集`} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium hover:bg-muted"><Pencil size={15} aria-hidden="true" />編集</button>
                          <button type="button" onClick={() => void deleteRecord(record.id)} disabled={deletingId === record.id} aria-label={`${record.title}を削除`} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium text-destructive hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"><Trash2 size={15} aria-hidden="true" />{deletingId === record.id ? '削除中…' : '削除'}</button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <footer className="mt-12 border-t border-border pt-5 text-center text-xs text-muted-foreground">StudyLog — 学びを記録して、成長につなげよう</footer>
          </>
        )}
      </div>
    </main>
  )
}
