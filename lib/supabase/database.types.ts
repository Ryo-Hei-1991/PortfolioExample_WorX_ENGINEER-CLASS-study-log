export type Database = {
  public: {
    Tables: {
      study_records: {
        Row: {
          id: string
          user_id: string
          title: string
          category: string
          content: string
          study_minutes: number
          study_date: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          category: string
          content: string
          study_minutes: number
          study_date: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          category?: string
          content?: string
          study_minutes?: number
          study_date?: string
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

export type StudyRecord = Database['public']['Tables']['study_records']['Row']
export type StudyRecordInsert = Database['public']['Tables']['study_records']['Insert']
export type StudyRecordUpdate = Database['public']['Tables']['study_records']['Update']
