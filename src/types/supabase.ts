export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      cart_items: {
        Row: {
          product_id: string
          quantity: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          product_id: string
          quantity: number
          updated_at?: string
          user_id: string
        }
        Update: {
          product_id?: string
          quantity?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      demo_orders: {
        Row: {
          created_at: string
          customer: Json | null
          id: string
          items: NonNullable<Json>
          order_items: Json | null
          status: string
          total_vnd: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer?: Json | null
          id: string
          items?: NonNullable<Json>
          order_items?: Json | null
          status: string
          total_vnd: number
          user_id: string
        }
        Update: {
          created_at?: string
          customer?: Json | null
          id?: string
          items?: NonNullable<Json>
          order_items?: Json | null
          status?: string
          total_vnd?: number
          user_id?: string
        }
        Relationships: []
      }
      game_progress: {
        Row: {
          attempts: number
          awarded_coins: number
          best_reward: number
          best_score: number
          first_completion_lucky_turn_granted: boolean
          game_id: string
          last_played_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          awarded_coins?: number
          best_reward?: number
          best_score?: number
          first_completion_lucky_turn_granted?: boolean
          game_id: string
          last_played_at?: string | null
          user_id: string
        }
        Update: {
          attempts?: number
          awarded_coins?: number
          best_reward?: number
          best_score?: number
          first_completion_lucky_turn_granted?: boolean
          game_id?: string
          last_played_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      lucky_tree_states: {
        Row: {
          available_turns: number
          claimed_event_keys: string[]
          daily_date: string
          daily_picked_count: number
          granted_mission_turn_ids: string[]
          history: NonNullable<Json>
          nv20_claimed_date: string | null
          nv20_claims: NonNullable<Json>
          total_picked_count: number
          updated_at: string
          user_id: string
          voucher_stock_by_id: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          available_turns?: number
          claimed_event_keys?: string[]
          daily_date: string
          daily_picked_count?: number
          granted_mission_turn_ids?: string[]
          history?: NonNullable<Json>
          nv20_claimed_date?: string | null
          nv20_claims?: NonNullable<Json>
          total_picked_count?: number
          updated_at?: string
          user_id: string
          voucher_stock_by_id?: NonNullable<Json>
        }
        Update: {
          available_turns?: number
          claimed_event_keys?: string[]
          daily_date?: string
          daily_picked_count?: number
          granted_mission_turn_ids?: string[]
          history?: NonNullable<Json>
          nv20_claimed_date?: string | null
          nv20_claims?: NonNullable<Json>
          total_picked_count?: number
          updated_at?: string
          user_id?: string
          voucher_stock_by_id?: NonNullable<Json>
        }
        Relationships: []
      }
      missions_states: {
        Row: {
          green_badge_unlocked: boolean
          green_set_claimed_at: string | null
          green_task_one_completed_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          green_badge_unlocked?: boolean
          green_set_claimed_at?: string | null
          green_task_one_completed_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          green_badge_unlocked?: boolean
          green_set_claimed_at?: string | null
          green_task_one_completed_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      passport_check_ins: {
        Row: {
          checked_in_at: string
          destination_id: string
          feedback: Json | null
          id: number
          memory: string | null
          method: string
          photo: string | null
          review: string | null
          stamp_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checked_in_at?: string
          destination_id: string
          feedback?: Json | null
          id?: never
          memory?: string | null
          method?: string
          photo?: string | null
          review?: string | null
          stamp_id: string
          user_id: string
        }
        Update: {
          checked_in_at?: string
          destination_id?: string
          feedback?: Json | null
          id?: never
          memory?: string | null
          method?: string
          photo?: string | null
          review?: string | null
          stamp_id?: string
          user_id?: string
        }
        Relationships: []
      }
      passport_memories: {
        Row: {
          caption: string | null
          created_at: string
          destination_id: string
          id: string
          photo_data_url: string | null
          stamp_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          destination_id: string
          id: string
          photo_data_url?: string | null
          stamp_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          destination_id?: string
          id?: string
          photo_data_url?: string | null
          stamp_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          accepted_terms_at: string | null
          avatar_url: string | null
          birth_date: string | null
          created_at: string
          demo_email: string | null
          display_name: string
          interests: string[]
          local_profile_id: string
          passport_code: string | null
          province: string | null
          unlocked_achievement_ids: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_terms_at?: string | null
          avatar_url?: string | null
          birth_date?: string | null
          created_at?: string
          demo_email?: string | null
          display_name: string
          interests?: string[]
          local_profile_id: string
          passport_code?: string | null
          province?: string | null
          unlocked_achievement_ids?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          accepted_terms_at?: string | null
          avatar_url?: string | null
          birth_date?: string | null
          created_at?: string
          demo_email?: string | null
          display_name?: string
          interests?: string[]
          local_profile_id?: string
          passport_code?: string | null
          province?: string | null
          unlocked_achievement_ids?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reward_transactions: {
        Row: {
          amount: number
          created_at: string
          event_key: string | null
          id: string
          reason: string
          source: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          event_key?: string | null
          id: string
          reason: string
          source?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          event_key?: string | null
          id?: string
          reason?: string
          source?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_favorites: {
        Row: {
          created_at: string
          item_id: string
          item_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          item_id: string
          item_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          item_id?: string
          item_type?: string
          user_id?: string
        }
        Relationships: []
      }
      user_vouchers: {
        Row: {
          code: string
          condition_text: string | null
          cost_xu: number
          discount_label: string | null
          expires_at: string
          id: string
          partner_note: string | null
          redeemed_at: string
          status: string
          title: string
          used_at: string | null
          user_id: string
          voucher_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          condition_text?: string | null
          cost_xu?: number
          discount_label?: string | null
          expires_at: string
          id: string
          partner_note?: string | null
          redeemed_at?: string
          status: string
          title: string
          used_at?: string | null
          user_id: string
          voucher_id: string
        }
        Update: {
          code?: string
          condition_text?: string | null
          cost_xu?: number
          discount_label?: string | null
          expires_at?: string
          id?: string
          partner_note?: string | null
          redeemed_at?: string
          status?: string
          title?: string
          used_at?: string | null
          user_id?: string
          voucher_id?: string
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

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

