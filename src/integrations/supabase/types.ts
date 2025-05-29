export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      appointments: {
        Row: {
          appointment_date: string
          appointment_time: string
          created_at: string
          id: string
          location: string | null
          notes: string | null
          title: string
          user_id: string
        }
        Insert: {
          appointment_date: string
          appointment_time: string
          created_at?: string
          id?: string
          location?: string | null
          notes?: string | null
          title: string
          user_id: string
        }
        Update: {
          appointment_date?: string
          appointment_time?: string
          created_at?: string
          id?: string
          location?: string | null
          notes?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      health_data_sources: {
        Row: {
          access_token: string | null
          created_at: string
          id: string
          is_connected: boolean
          last_sync_at: string | null
          refresh_token: string | null
          source_name: string
          source_type: string
          token_expires_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          access_token?: string | null
          created_at?: string
          id?: string
          is_connected?: boolean
          last_sync_at?: string | null
          refresh_token?: string | null
          source_name: string
          source_type: string
          token_expires_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string | null
          created_at?: string
          id?: string
          is_connected?: boolean
          last_sync_at?: string | null
          refresh_token?: string | null
          source_name?: string
          source_type?: string
          token_expires_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      health_records: {
        Row: {
          id: string
          notes: string | null
          record_type: string
          recorded_at: string
          unit: string | null
          user_id: string
          value: string
        }
        Insert: {
          id?: string
          notes?: string | null
          record_type: string
          recorded_at?: string
          unit?: string | null
          user_id: string
          value: string
        }
        Update: {
          id?: string
          notes?: string | null
          record_type?: string
          recorded_at?: string
          unit?: string | null
          user_id?: string
          value?: string
        }
        Relationships: []
      }
      health_tips: {
        Row: {
          category: string
          created_at: string
          health_focus: string[] | null
          id: string
          tip_text: string
        }
        Insert: {
          category: string
          created_at?: string
          health_focus?: string[] | null
          id?: string
          tip_text: string
        }
        Update: {
          category?: string
          created_at?: string
          health_focus?: string[] | null
          id?: string
          tip_text?: string
        }
        Relationships: []
      }
      med_profiles: {
        Row: {
          allergies: string[] | null
          conditions: string[] | null
          created_at: string
          date_of_birth: string | null
          first_name: string | null
          gender: string | null
          height: number | null
          hospital_patient_number: string | null
          id: string
          last_name: string | null
          phone_number: string | null
          profile_picture_url: string | null
          weight: number | null
        }
        Insert: {
          allergies?: string[] | null
          conditions?: string[] | null
          created_at?: string
          date_of_birth?: string | null
          first_name?: string | null
          gender?: string | null
          height?: number | null
          hospital_patient_number?: string | null
          id: string
          last_name?: string | null
          phone_number?: string | null
          profile_picture_url?: string | null
          weight?: number | null
        }
        Update: {
          allergies?: string[] | null
          conditions?: string[] | null
          created_at?: string
          date_of_birth?: string | null
          first_name?: string | null
          gender?: string | null
          height?: number | null
          hospital_patient_number?: string | null
          id?: string
          last_name?: string | null
          phone_number?: string | null
          profile_picture_url?: string | null
          weight?: number | null
        }
        Relationships: []
      }
      medications: {
        Row: {
          created_at: string
          dosage: string
          end_date: string | null
          frequency: string
          id: string
          instructions: string | null
          is_active: boolean | null
          name: string
          qr_code_data: string | null
          start_date: string
          user_id: string
        }
        Insert: {
          created_at?: string
          dosage: string
          end_date?: string | null
          frequency: string
          id?: string
          instructions?: string | null
          is_active?: boolean | null
          name: string
          qr_code_data?: string | null
          start_date: string
          user_id: string
        }
        Update: {
          created_at?: string
          dosage?: string
          end_date?: string | null
          frequency?: string
          id?: string
          instructions?: string | null
          is_active?: boolean | null
          name?: string
          qr_code_data?: string | null
          start_date?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string | null
          email: string | null
          id: string
          username: string | null
        }
        Insert: {
          created_at?: string | null
          email?: string | null
          id: string
          username?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          id?: string
          username?: string | null
        }
        Relationships: []
      }
      searches: {
        Row: {
          id: string
          profiles: Json | null
          query: string
          timestamp: string | null
          user_id: string
        }
        Insert: {
          id?: string
          profiles?: Json | null
          query: string
          timestamp?: string | null
          user_id: string
        }
        Update: {
          id?: string
          profiles?: Json | null
          query?: string
          timestamp?: string | null
          user_id?: string
        }
        Relationships: []
      }
      sources: {
        Row: {
          data: Json | null
          id: string
          platform: string | null
          search_id: string
          type: string
          url: string | null
        }
        Insert: {
          data?: Json | null
          id?: string
          platform?: string | null
          search_id: string
          type: string
          url?: string | null
        }
        Update: {
          data?: Json | null
          id?: string
          platform?: string | null
          search_id?: string
          type?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sources_search_id_fkey"
            columns: ["search_id"]
            isOneToOne: false
            referencedRelation: "searches"
            referencedColumns: ["id"]
          },
        ]
      }
      synced_health_data: {
        Row: {
          created_at: string
          data_type: string
          id: string
          raw_data: Json | null
          recorded_at: string
          source_id: string
          synced_at: string
          unit: string
          user_id: string
          value: number
        }
        Insert: {
          created_at?: string
          data_type: string
          id?: string
          raw_data?: Json | null
          recorded_at: string
          source_id: string
          synced_at?: string
          unit: string
          user_id: string
          value: number
        }
        Update: {
          created_at?: string
          data_type?: string
          id?: string
          raw_data?: Json | null
          recorded_at?: string
          source_id?: string
          synced_at?: string
          unit?: string
          user_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "synced_health_data_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "health_data_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string
          email: string | null
          id: number
          password: string | null
          username: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: number
          password?: string | null
          username?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: number
          password?: string | null
          username?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
