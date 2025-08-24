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
    PostgrestVersion: "12.2.12 (cd3cf9e)"
  }
  public: {
    Tables: {
      investment_projects: {
        Row: {
          available_shares: number
          created_at: string
          current_funding: number | null
          description: string | null
          expected_roi: number | null
          id: string
          location: string
          project_duration_months: number | null
          project_type: string
          property_type: string
          prospectus_url: string | null
          rt_price_per_share: number
          status: string | null
          target_funding: number
          title: string
          total_shares: number
          updated_at: string
        }
        Insert: {
          available_shares: number
          created_at?: string
          current_funding?: number | null
          description?: string | null
          expected_roi?: number | null
          id?: string
          location: string
          project_duration_months?: number | null
          project_type: string
          property_type: string
          prospectus_url?: string | null
          rt_price_per_share: number
          status?: string | null
          target_funding: number
          title: string
          total_shares: number
          updated_at?: string
        }
        Update: {
          available_shares?: number
          created_at?: string
          current_funding?: number | null
          description?: string | null
          expected_roi?: number | null
          id?: string
          location?: string
          project_duration_months?: number | null
          project_type?: string
          property_type?: string
          prospectus_url?: string | null
          rt_price_per_share?: number
          status?: string | null
          target_funding?: number
          title?: string
          total_shares?: number
          updated_at?: string
        }
        Relationships: []
      }
      investments: {
        Row: {
          id: string
          investor_id: string
          price_per_token: number
          property_id: string
          purchased_at: string
          token_id: string
          tokens_purchased: number
          total_amount: number
          transaction_hash: string | null
        }
        Insert: {
          id?: string
          investor_id: string
          price_per_token: number
          property_id: string
          purchased_at?: string
          token_id: string
          tokens_purchased: number
          total_amount: number
          transaction_hash?: string | null
        }
        Update: {
          id?: string
          investor_id?: string
          price_per_token?: number
          property_id?: string
          purchased_at?: string
          token_id?: string
          tokens_purchased?: number
          total_amount?: number
          transaction_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "investments_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "investments_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investments_token_id_fkey"
            columns: ["token_id"]
            isOneToOne: false
            referencedRelation: "property_tokens"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_fees: {
        Row: {
          amount_usd: number
          collected_at: string
          fee_type: string
          id: string
          source_transaction_id: string | null
        }
        Insert: {
          amount_usd: number
          collected_at?: string
          fee_type: string
          id?: string
          source_transaction_id?: string | null
        }
        Update: {
          amount_usd?: number
          collected_at?: string
          fee_type?: string
          id?: string
          source_transaction_id?: string | null
        }
        Relationships: []
      }
      professional_validations: {
        Row: {
          completed_at: string | null
          created_at: string
          estimated_value: number
          id: string
          professional_id: string
          property_id: string
          status: Database["public"]["Enums"]["validation_status"]
          validation_documents: string[] | null
          validation_report: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          estimated_value: number
          id?: string
          professional_id: string
          property_id: string
          status?: Database["public"]["Enums"]["validation_status"]
          validation_documents?: string[] | null
          validation_report: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          estimated_value?: number
          id?: string
          professional_id?: string
          property_id?: string
          status?: Database["public"]["Enums"]["validation_status"]
          validation_documents?: string[] | null
          validation_report?: string
        }
        Relationships: [
          {
            foreignKeyName: "professional_validations_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "professional_validations_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          city: string | null
          country: string | null
          created_at: string
          date_of_birth: string | null
          email: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          date_of_birth?: string | null
          email: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      project_investments: {
        Row: {
          id: string
          investor_id: string
          project_id: string | null
          purchase_price_per_share: number
          purchased_at: string
          rt_amount: number
          shares_purchased: number
        }
        Insert: {
          id?: string
          investor_id: string
          project_id?: string | null
          purchase_price_per_share: number
          purchased_at?: string
          rt_amount: number
          shares_purchased: number
        }
        Update: {
          id?: string
          investor_id?: string
          project_id?: string | null
          purchase_price_per_share?: number
          purchased_at?: string
          rt_amount?: number
          shares_purchased?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_investments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "investment_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      properties: {
        Row: {
          address: string
          bathrooms: number | null
          bedrooms: number | null
          built_area: number | null
          city: string
          country: string
          created_at: string
          description: string | null
          documents: string[] | null
          estimated_value: number | null
          id: string
          images: string[] | null
          latitude: number | null
          longitude: number | null
          owner_id: string
          professional_id: string | null
          property_type: string
          status: Database["public"]["Enums"]["property_status"]
          title: string
          tokenized_at: string | null
          total_area: number | null
          updated_at: string
          validated_at: string | null
          validated_value: number | null
          year_built: number | null
        }
        Insert: {
          address: string
          bathrooms?: number | null
          bedrooms?: number | null
          built_area?: number | null
          city: string
          country: string
          created_at?: string
          description?: string | null
          documents?: string[] | null
          estimated_value?: number | null
          id?: string
          images?: string[] | null
          latitude?: number | null
          longitude?: number | null
          owner_id: string
          professional_id?: string | null
          property_type: string
          status?: Database["public"]["Enums"]["property_status"]
          title: string
          tokenized_at?: string | null
          total_area?: number | null
          updated_at?: string
          validated_at?: string | null
          validated_value?: number | null
          year_built?: number | null
        }
        Update: {
          address?: string
          bathrooms?: number | null
          bedrooms?: number | null
          built_area?: number | null
          city?: string
          country?: string
          created_at?: string
          description?: string | null
          documents?: string[] | null
          estimated_value?: number | null
          id?: string
          images?: string[] | null
          latitude?: number | null
          longitude?: number | null
          owner_id?: string
          professional_id?: string | null
          property_type?: string
          status?: Database["public"]["Enums"]["property_status"]
          title?: string
          tokenized_at?: string | null
          total_area?: number | null
          updated_at?: string
          validated_at?: string | null
          validated_value?: number | null
          year_built?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "properties_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "properties_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      property_tokens: {
        Row: {
          available_supply: number
          blockchain_address: string | null
          contract_address: string | null
          created_at: string
          id: string
          price_per_token: number
          property_id: string
          token_name: string
          token_symbol: string
          total_supply: number
          updated_at: string
        }
        Insert: {
          available_supply: number
          blockchain_address?: string | null
          contract_address?: string | null
          created_at?: string
          id?: string
          price_per_token: number
          property_id: string
          token_name: string
          token_symbol: string
          total_supply: number
          updated_at?: string
        }
        Update: {
          available_supply?: number
          blockchain_address?: string | null
          contract_address?: string | null
          created_at?: string
          id?: string
          price_per_token?: number
          property_id?: string
          token_name?: string
          token_symbol?: string
          total_supply?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_tokens_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      rt_token_metrics: {
        Row: {
          circulating_supply: number | null
          current_price_usd: number | null
          id: string
          market_cap_usd: number | null
          platform_revenue: number | null
          total_platform_value: number | null
          total_supply: number | null
          updated_at: string
        }
        Insert: {
          circulating_supply?: number | null
          current_price_usd?: number | null
          id?: string
          market_cap_usd?: number | null
          platform_revenue?: number | null
          total_platform_value?: number | null
          total_supply?: number | null
          updated_at?: string
        }
        Update: {
          circulating_supply?: number | null
          current_price_usd?: number | null
          id?: string
          market_cap_usd?: number | null
          platform_revenue?: number | null
          total_platform_value?: number | null
          total_supply?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      rt_trades: {
        Row: {
          buyer_id: string | null
          executed_at: string
          id: string
          platform_fee: number | null
          price_per_rt: number
          rt_amount: number
          seller_id: string | null
          total_usd: number
          trade_type: string
        }
        Insert: {
          buyer_id?: string | null
          executed_at?: string
          id?: string
          platform_fee?: number | null
          price_per_rt: number
          rt_amount: number
          seller_id?: string | null
          total_usd: number
          trade_type: string
        }
        Update: {
          buyer_id?: string | null
          executed_at?: string
          id?: string
          platform_fee?: number | null
          price_per_rt?: number
          rt_amount?: number
          seller_id?: string | null
          total_usd?: number
          trade_type?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          completed_at: string | null
          created_at: string
          currency: string
          id: string
          property_id: string | null
          status: Database["public"]["Enums"]["transaction_status"]
          transaction_hash: string | null
          transaction_type: Database["public"]["Enums"]["transaction_type"]
          user_id: string
        }
        Insert: {
          amount: number
          completed_at?: string | null
          created_at?: string
          currency?: string
          id?: string
          property_id?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
          transaction_hash?: string | null
          transaction_type: Database["public"]["Enums"]["transaction_type"]
          user_id: string
        }
        Update: {
          amount?: number
          completed_at?: string | null
          created_at?: string
          currency?: string
          id?: string
          property_id?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
          transaction_hash?: string | null
          transaction_type?: Database["public"]["Enums"]["transaction_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_roles: {
        Row: {
          assigned_at: string
          id: string
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Insert: {
          assigned_at?: string
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Update: {
          assigned_at?: string
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      verification_documents: {
        Row: {
          document_type: Database["public"]["Enums"]["document_type"]
          document_url: string
          id: string
          notes: string | null
          status: Database["public"]["Enums"]["verification_status"]
          uploaded_at: string
          user_id: string
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          document_type: Database["public"]["Enums"]["document_type"]
          document_url: string
          id?: string
          notes?: string | null
          status?: Database["public"]["Enums"]["verification_status"]
          uploaded_at?: string
          user_id: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          document_type?: Database["public"]["Enums"]["document_type"]
          document_url?: string
          id?: string
          notes?: string | null
          status?: Database["public"]["Enums"]["verification_status"]
          uploaded_at?: string
          user_id?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "verification_documents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      wallets: {
        Row: {
          balance_rt: number | null
          balance_usd: number | null
          created_at: string
          id: string
          updated_at: string
          user_id: string | null
          wallet_type: string
        }
        Insert: {
          balance_rt?: number | null
          balance_usd?: number | null
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string | null
          wallet_type?: string
        }
        Update: {
          balance_rt?: number | null
          balance_usd?: number | null
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string | null
          wallet_type?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["user_role"]
      }
      grant_admin_access: {
        Args: { target_email: string }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["user_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: {
        Args: { user_id?: string }
        Returns: boolean
      }
    }
    Enums: {
      document_type:
        | "passport"
        | "driver_license"
        | "proof_of_address"
        | "property_deed"
        | "survey_report"
        | "inspection_report"
        | "appraisal_report"
        | "legal_documents"
        | "insurance_documents"
        | "tax_documents"
        | "permit_documents"
        | "environmental_report"
        | "other"
      property_status:
        | "draft"
        | "pending_validation"
        | "verified"
        | "rejected"
        | "tokenized"
        | "pending"
        | "under_validation"
      property_type: "residential" | "commercial" | "industrial" | "land"
      transaction_status: "pending" | "completed" | "failed"
      transaction_type:
        | "token_purchase"
        | "token_sale"
        | "withdrawal"
        | "deposit"
      user_role: "owner" | "investor" | "professional" | "admin"
      validation_status: "pending" | "approved" | "rejected"
      verification_status: "pending" | "verified" | "rejected"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      document_type: [
        "passport",
        "driver_license",
        "proof_of_address",
        "property_deed",
        "survey_report",
        "inspection_report",
        "appraisal_report",
        "legal_documents",
        "insurance_documents",
        "tax_documents",
        "permit_documents",
        "environmental_report",
        "other",
      ],
      property_status: [
        "draft",
        "pending_validation",
        "verified",
        "rejected",
        "tokenized",
        "pending",
        "under_validation",
      ],
      property_type: ["residential", "commercial", "industrial", "land"],
      transaction_status: ["pending", "completed", "failed"],
      transaction_type: [
        "token_purchase",
        "token_sale",
        "withdrawal",
        "deposit",
      ],
      user_role: ["owner", "investor", "professional", "admin"],
      validation_status: ["pending", "approved", "rejected"],
      verification_status: ["pending", "verified", "rejected"],
    },
  },
} as const
