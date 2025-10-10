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
      apartment_units: {
        Row: {
          area_sqm: number
          bathrooms: number
          bedrooms: number
          contribution_percentage: number | null
          contributions_usd: number | null
          coordinates: Json
          created_at: string
          features: string[] | null
          floor_number: number
          floor_plan_url: string | null
          id: string
          notes: string | null
          price_usd: number
          project_id: string
          reserved_at: string | null
          reserved_by: string | null
          sold_at: string | null
          sold_to: string | null
          status: Database["public"]["Enums"]["plot_status"]
          unit_number: string
          unit_type: string | null
          updated_at: string
        }
        Insert: {
          area_sqm: number
          bathrooms: number
          bedrooms: number
          contribution_percentage?: number | null
          contributions_usd?: number | null
          coordinates: Json
          created_at?: string
          features?: string[] | null
          floor_number: number
          floor_plan_url?: string | null
          id?: string
          notes?: string | null
          price_usd: number
          project_id: string
          reserved_at?: string | null
          reserved_by?: string | null
          sold_at?: string | null
          sold_to?: string | null
          status?: Database["public"]["Enums"]["plot_status"]
          unit_number: string
          unit_type?: string | null
          updated_at?: string
        }
        Update: {
          area_sqm?: number
          bathrooms?: number
          bedrooms?: number
          contribution_percentage?: number | null
          contributions_usd?: number | null
          coordinates?: Json
          created_at?: string
          features?: string[] | null
          floor_number?: number
          floor_plan_url?: string | null
          id?: string
          notes?: string | null
          price_usd?: number
          project_id?: string
          reserved_at?: string | null
          reserved_by?: string | null
          sold_at?: string | null
          sold_to?: string | null
          status?: Database["public"]["Enums"]["plot_status"]
          unit_number?: string
          unit_type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "apartment_units_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "investment_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      document_uploads: {
        Row: {
          created_at: string | null
          document_type: string
          file_name: string
          file_path: string
          file_size: number
          file_type: string
          id: string
          intent_id: string | null
          property_id: string | null
          rejection_reason: string | null
          status: string | null
          user_id: string
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          created_at?: string | null
          document_type: string
          file_name: string
          file_path: string
          file_size: number
          file_type: string
          id?: string
          intent_id?: string | null
          property_id?: string | null
          rejection_reason?: string | null
          status?: string | null
          user_id: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          created_at?: string | null
          document_type?: string
          file_name?: string
          file_path?: string
          file_size?: number
          file_type?: string
          id?: string
          intent_id?: string | null
          property_id?: string | null
          rejection_reason?: string | null
          status?: string | null
          user_id?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "document_uploads_intent_id_fkey"
            columns: ["intent_id"]
            isOneToOne: false
            referencedRelation: "ream_intents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_uploads_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_uploads_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties_public"
            referencedColumns: ["id"]
          },
        ]
      }
      email_queue: {
        Row: {
          body: string
          created_at: string | null
          error_message: string | null
          id: string
          recipient_email: string
          recipient_user_id: string | null
          sent_at: string | null
          status: string | null
          subject: string
          template_data: Json | null
          template_name: string | null
        }
        Insert: {
          body: string
          created_at?: string | null
          error_message?: string | null
          id?: string
          recipient_email: string
          recipient_user_id?: string | null
          sent_at?: string | null
          status?: string | null
          subject: string
          template_data?: Json | null
          template_name?: string | null
        }
        Update: {
          body?: string
          created_at?: string | null
          error_message?: string | null
          id?: string
          recipient_email?: string
          recipient_user_id?: string | null
          sent_at?: string | null
          status?: string | null
          subject?: string
          template_data?: Json | null
          template_name?: string | null
        }
        Relationships: []
      }
      floor_plans: {
        Row: {
          available_units: number
          created_at: string
          floor_name: string
          floor_number: number
          id: string
          project_id: string
          svg_data: string
          total_units: number
          updated_at: string
        }
        Insert: {
          available_units?: number
          created_at?: string
          floor_name: string
          floor_number: number
          id?: string
          project_id: string
          svg_data: string
          total_units?: number
          updated_at?: string
        }
        Update: {
          available_units?: number
          created_at?: string
          floor_name?: string
          floor_number?: number
          id?: string
          project_id?: string
          svg_data?: string
          total_units?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "floor_plans_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "investment_projects"
            referencedColumns: ["id"]
          },
        ]
      }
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
            foreignKeyName: "investments_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties_public"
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
      plots: {
        Row: {
          area_sqm: number
          contribution_percentage: number | null
          contributions_usd: number | null
          coordinates: Json
          created_at: string
          features: string[] | null
          id: string
          notes: string | null
          plot_number: string
          plot_type: string | null
          price_usd: number
          project_id: string
          reserved_at: string | null
          reserved_by: string | null
          sold_at: string | null
          sold_to: string | null
          status: Database["public"]["Enums"]["plot_status"]
          updated_at: string
        }
        Insert: {
          area_sqm: number
          contribution_percentage?: number | null
          contributions_usd?: number | null
          coordinates: Json
          created_at?: string
          features?: string[] | null
          id?: string
          notes?: string | null
          plot_number: string
          plot_type?: string | null
          price_usd: number
          project_id: string
          reserved_at?: string | null
          reserved_by?: string | null
          sold_at?: string | null
          sold_to?: string | null
          status?: Database["public"]["Enums"]["plot_status"]
          updated_at?: string
        }
        Update: {
          area_sqm?: number
          contribution_percentage?: number | null
          contributions_usd?: number | null
          coordinates?: Json
          created_at?: string
          features?: string[] | null
          id?: string
          notes?: string | null
          plot_number?: string
          plot_type?: string | null
          price_usd?: number
          project_id?: string
          reserved_at?: string | null
          reserved_by?: string | null
          sold_at?: string | null
          sold_to?: string | null
          status?: Database["public"]["Enums"]["plot_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "plots_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "investment_projects"
            referencedColumns: ["id"]
          },
        ]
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
          {
            foreignKeyName: "professional_validations_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties_public"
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
          completion_percentage: number | null
          country: string
          created_at: string
          description: string | null
          documents: string[] | null
          estimated_value: number | null
          external_listing_platform: string | null
          external_listing_url: string | null
          geo: Json | null
          id: string
          images: string[] | null
          latitude: number | null
          legal_description: string | null
          listed_since: string | null
          longitude: number | null
          owner_id: string
          pre_tokenization_interest_count: number | null
          professional_id: string | null
          property_type: string
          status: Database["public"]["Enums"]["property_status"]
          title: string
          title_number: string | null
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
          completion_percentage?: number | null
          country: string
          created_at?: string
          description?: string | null
          documents?: string[] | null
          estimated_value?: number | null
          external_listing_platform?: string | null
          external_listing_url?: string | null
          geo?: Json | null
          id?: string
          images?: string[] | null
          latitude?: number | null
          legal_description?: string | null
          listed_since?: string | null
          longitude?: number | null
          owner_id: string
          pre_tokenization_interest_count?: number | null
          professional_id?: string | null
          property_type: string
          status?: Database["public"]["Enums"]["property_status"]
          title: string
          title_number?: string | null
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
          completion_percentage?: number | null
          country?: string
          created_at?: string
          description?: string | null
          documents?: string[] | null
          estimated_value?: number | null
          external_listing_platform?: string | null
          external_listing_url?: string | null
          geo?: Json | null
          id?: string
          images?: string[] | null
          latitude?: number | null
          legal_description?: string | null
          listed_since?: string | null
          longitude?: number | null
          owner_id?: string
          pre_tokenization_interest_count?: number | null
          professional_id?: string | null
          property_type?: string
          status?: Database["public"]["Enums"]["property_status"]
          title?: string
          title_number?: string | null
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
      property_interest: {
        Row: {
          anonymous: boolean | null
          created_at: string | null
          id: string
          interest_type: string
          message: string | null
          pre_bid_amount: number | null
          property_id: string
          user_id: string
        }
        Insert: {
          anonymous?: boolean | null
          created_at?: string | null
          id?: string
          interest_type: string
          message?: string | null
          pre_bid_amount?: number | null
          property_id: string
          user_id: string
        }
        Update: {
          anonymous?: boolean | null
          created_at?: string | null
          id?: string
          interest_type?: string
          message?: string | null
          pre_bid_amount?: number | null
          property_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_interest_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_interest_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties_public"
            referencedColumns: ["id"]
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
          {
            foreignKeyName: "property_tokens_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties_public"
            referencedColumns: ["id"]
          },
        ]
      }
      ream_audit_logs: {
        Row: {
          action: string | null
          created_at: string | null
          details: Json | null
          entity: string | null
          entity_id: string | null
          id: number
          performed_by: string | null
        }
        Insert: {
          action?: string | null
          created_at?: string | null
          details?: Json | null
          entity?: string | null
          entity_id?: string | null
          id?: number
          performed_by?: string | null
        }
        Update: {
          action?: string | null
          created_at?: string | null
          details?: Json | null
          entity?: string | null
          entity_id?: string | null
          id?: number
          performed_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ream_audit_logs_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ream_contracts: {
        Row: {
          contract_address: string | null
          contract_hash: string | null
          created_at: string | null
          executed_at: string | null
          id: string
          offer_id: string
          status: Database["public"]["Enums"]["ream_contract_status"] | null
          terms: Json | null
        }
        Insert: {
          contract_address?: string | null
          contract_hash?: string | null
          created_at?: string | null
          executed_at?: string | null
          id?: string
          offer_id: string
          status?: Database["public"]["Enums"]["ream_contract_status"] | null
          terms?: Json | null
        }
        Update: {
          contract_address?: string | null
          contract_hash?: string | null
          created_at?: string | null
          executed_at?: string | null
          id?: string
          offer_id?: string
          status?: Database["public"]["Enums"]["ream_contract_status"] | null
          terms?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "ream_contracts_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "ream_offers"
            referencedColumns: ["id"]
          },
        ]
      }
      ream_custody: {
        Row: {
          created_at: string | null
          custody_metadata: Json | null
          held_by: string | null
          id: string
          token_id: string
        }
        Insert: {
          created_at?: string | null
          custody_metadata?: Json | null
          held_by?: string | null
          id?: string
          token_id: string
        }
        Update: {
          created_at?: string | null
          custody_metadata?: Json | null
          held_by?: string | null
          id?: string
          token_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ream_custody_token_id_fkey"
            columns: ["token_id"]
            isOneToOne: false
            referencedRelation: "ream_tokens"
            referencedColumns: ["id"]
          },
        ]
      }
      ream_intents: {
        Row: {
          created_at: string | null
          id: string
          initiator_id: string
          initiator_professional_id: string | null
          property_id: string
          source: Database["public"]["Enums"]["ream_intent_source"]
          status: Database["public"]["Enums"]["ream_validation_status"] | null
          summary: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          initiator_id: string
          initiator_professional_id?: string | null
          property_id: string
          source: Database["public"]["Enums"]["ream_intent_source"]
          status?: Database["public"]["Enums"]["ream_validation_status"] | null
          summary?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          initiator_id?: string
          initiator_professional_id?: string | null
          property_id?: string
          source?: Database["public"]["Enums"]["ream_intent_source"]
          status?: Database["public"]["Enums"]["ream_validation_status"] | null
          summary?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ream_intents_initiator_professional_id_fkey"
            columns: ["initiator_professional_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "ream_intents_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ream_intents_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties_public"
            referencedColumns: ["id"]
          },
        ]
      }
      ream_lodgements: {
        Row: {
          created_at: string | null
          id: string
          intent_id: string
          lodged_by: string | null
          lodgement_receipt_uri: string | null
          uploaded_documents: Json | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          intent_id: string
          lodged_by?: string | null
          lodgement_receipt_uri?: string | null
          uploaded_documents?: Json | null
        }
        Update: {
          created_at?: string | null
          id?: string
          intent_id?: string
          lodged_by?: string | null
          lodgement_receipt_uri?: string | null
          uploaded_documents?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "ream_lodgements_intent_id_fkey"
            columns: ["intent_id"]
            isOneToOne: false
            referencedRelation: "ream_intents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ream_lodgements_lodged_by_fkey"
            columns: ["lodged_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ream_offers: {
        Row: {
          created_at: string | null
          expires_at: string | null
          generated_by: string | null
          id: string
          intent_id: string
          offer_amount: number | null
          offer_currency: string | null
          status: Database["public"]["Enums"]["ream_offer_status"] | null
          terms: Json | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          expires_at?: string | null
          generated_by?: string | null
          id?: string
          intent_id: string
          offer_amount?: number | null
          offer_currency?: string | null
          status?: Database["public"]["Enums"]["ream_offer_status"] | null
          terms?: Json | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          expires_at?: string | null
          generated_by?: string | null
          id?: string
          intent_id?: string
          offer_amount?: number | null
          offer_currency?: string | null
          status?: Database["public"]["Enums"]["ream_offer_status"] | null
          terms?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ream_offers_generated_by_fkey"
            columns: ["generated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "ream_offers_intent_id_fkey"
            columns: ["intent_id"]
            isOneToOne: false
            referencedRelation: "ream_intents"
            referencedColumns: ["id"]
          },
        ]
      }
      ream_panel_reviews: {
        Row: {
          created_at: string | null
          id: string
          panel_id: string
          review_report: Json | null
          reviewer_professional_id: string | null
          role: Database["public"]["Enums"]["ream_professional_role"] | null
          status: Database["public"]["Enums"]["ream_validation_status"] | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          panel_id: string
          review_report?: Json | null
          reviewer_professional_id?: string | null
          role?: Database["public"]["Enums"]["ream_professional_role"] | null
          status?: Database["public"]["Enums"]["ream_validation_status"] | null
        }
        Update: {
          created_at?: string | null
          id?: string
          panel_id?: string
          review_report?: Json | null
          reviewer_professional_id?: string | null
          role?: Database["public"]["Enums"]["ream_professional_role"] | null
          status?: Database["public"]["Enums"]["ream_validation_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "ream_panel_reviews_panel_id_fkey"
            columns: ["panel_id"]
            isOneToOne: false
            referencedRelation: "ream_panels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ream_panel_reviews_reviewer_professional_id_fkey"
            columns: ["reviewer_professional_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ream_panels: {
        Row: {
          consolidated_report: Json | null
          created_at: string | null
          encumbrance_check: boolean | null
          id: string
          intent_id: string
          marketability_score: number | null
          status: Database["public"]["Enums"]["ream_validation_status"] | null
          updated_at: string | null
        }
        Insert: {
          consolidated_report?: Json | null
          created_at?: string | null
          encumbrance_check?: boolean | null
          id?: string
          intent_id: string
          marketability_score?: number | null
          status?: Database["public"]["Enums"]["ream_validation_status"] | null
          updated_at?: string | null
        }
        Update: {
          consolidated_report?: Json | null
          created_at?: string | null
          encumbrance_check?: boolean | null
          id?: string
          intent_id?: string
          marketability_score?: number | null
          status?: Database["public"]["Enums"]["ream_validation_status"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ream_panels_intent_id_fkey"
            columns: ["intent_id"]
            isOneToOne: false
            referencedRelation: "ream_intents"
            referencedColumns: ["id"]
          },
        ]
      }
      ream_tokens: {
        Row: {
          contract_id: string | null
          id: string
          minted_at: string | null
          owner_id: string
          property_id: string
          status: Database["public"]["Enums"]["ream_token_status"] | null
          token_identifier: string | null
          token_metadata: Json | null
        }
        Insert: {
          contract_id?: string | null
          id?: string
          minted_at?: string | null
          owner_id: string
          property_id: string
          status?: Database["public"]["Enums"]["ream_token_status"] | null
          token_identifier?: string | null
          token_metadata?: Json | null
        }
        Update: {
          contract_id?: string | null
          id?: string
          minted_at?: string | null
          owner_id?: string
          property_id?: string
          status?: Database["public"]["Enums"]["ream_token_status"] | null
          token_identifier?: string | null
          token_metadata?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "ream_tokens_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "ream_contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ream_tokens_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "ream_tokens_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ream_tokens_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties_public"
            referencedColumns: ["id"]
          },
        ]
      }
      ream_txvk: {
        Row: {
          created_at: string | null
          id: string
          metadata: Json | null
          subject_id: string | null
          subject_type: string
          txvk: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          metadata?: Json | null
          subject_id?: string | null
          subject_type: string
          txvk: string
        }
        Update: {
          created_at?: string | null
          id?: string
          metadata?: Json | null
          subject_id?: string | null
          subject_type?: string
          txvk?: string
        }
        Relationships: []
      }
      ream_validations: {
        Row: {
          created_at: string | null
          deficiencies: string | null
          id: string
          indemnity_document_uri: string | null
          intent_id: string
          performed_by: string | null
          role: Database["public"]["Enums"]["ream_professional_role"] | null
          status: Database["public"]["Enums"]["ream_validation_status"] | null
          updated_at: string | null
          validation_report: string | null
        }
        Insert: {
          created_at?: string | null
          deficiencies?: string | null
          id?: string
          indemnity_document_uri?: string | null
          intent_id: string
          performed_by?: string | null
          role?: Database["public"]["Enums"]["ream_professional_role"] | null
          status?: Database["public"]["Enums"]["ream_validation_status"] | null
          updated_at?: string | null
          validation_report?: string | null
        }
        Update: {
          created_at?: string | null
          deficiencies?: string | null
          id?: string
          indemnity_document_uri?: string | null
          intent_id?: string
          performed_by?: string | null
          role?: Database["public"]["Enums"]["ream_professional_role"] | null
          status?: Database["public"]["Enums"]["ream_validation_status"] | null
          updated_at?: string | null
          validation_report?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ream_validations_intent_id_fkey"
            columns: ["intent_id"]
            isOneToOne: false
            referencedRelation: "ream_intents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ream_validations_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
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
      security_audit_log: {
        Row: {
          action: string
          created_at: string | null
          id: string
          ip_address: unknown | null
          new_values: Json | null
          old_values: Json | null
          record_id: string | null
          table_name: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          id?: string
          ip_address?: unknown | null
          new_values?: Json | null
          old_values?: Json | null
          record_id?: string | null
          table_name?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          id?: string
          ip_address?: unknown | null
          new_values?: Json | null
          old_values?: Json | null
          record_id?: string | null
          table_name?: string | null
          user_agent?: string | null
          user_id?: string | null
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
            foreignKeyName: "transactions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties_public"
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
      properties_public: {
        Row: {
          address: string | null
          bathrooms: number | null
          bedrooms: number | null
          built_area: number | null
          city: string | null
          completion_percentage: number | null
          country: string | null
          created_at: string | null
          description: string | null
          estimated_value: number | null
          id: string | null
          images: string[] | null
          latitude: number | null
          listed_since: string | null
          longitude: number | null
          pre_tokenization_interest_count: number | null
          property_type: string | null
          status: Database["public"]["Enums"]["property_status"] | null
          title: string | null
          total_area: number | null
          validated_value: number | null
          year_built: number | null
        }
        Insert: {
          address?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          built_area?: number | null
          city?: string | null
          completion_percentage?: number | null
          country?: string | null
          created_at?: string | null
          description?: string | null
          estimated_value?: number | null
          id?: string | null
          images?: string[] | null
          latitude?: number | null
          listed_since?: string | null
          longitude?: number | null
          pre_tokenization_interest_count?: number | null
          property_type?: string | null
          status?: Database["public"]["Enums"]["property_status"] | null
          title?: string | null
          total_area?: number | null
          validated_value?: number | null
          year_built?: number | null
        }
        Update: {
          address?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          built_area?: number | null
          city?: string | null
          completion_percentage?: number | null
          country?: string | null
          created_at?: string | null
          description?: string | null
          estimated_value?: number | null
          id?: string | null
          images?: string[] | null
          latitude?: number | null
          listed_since?: string | null
          longitude?: number | null
          pre_tokenization_interest_count?: number | null
          property_type?: string | null
          status?: Database["public"]["Enums"]["property_status"] | null
          title?: string | null
          total_area?: number | null
          validated_value?: number | null
          year_built?: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      credit_portfolio_bonus: {
        Args: { user_id_param: string }
        Returns: undefined
      }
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
      initialize_user_wallet: {
        Args: { user_id_param: string }
        Returns: undefined
      }
      is_admin: {
        Args: { user_id?: string }
        Returns: boolean
      }
      log_security_event: {
        Args: {
          p_action: string
          p_new_values?: Json
          p_old_values?: Json
          p_record_id?: string
          p_table_name?: string
        }
        Returns: undefined
      }
      queue_email: {
        Args: {
          p_body: string
          p_recipient_email: string
          p_recipient_user_id: string
          p_subject: string
          p_template_data?: Json
          p_template_name?: string
        }
        Returns: string
      }
      ream_audit_log: {
        Args: {
          p_action: string
          p_details?: Json
          p_entity: string
          p_entity_id: string
          p_performed_by: string
        }
        Returns: undefined
      }
      ream_generate_txvk: {
        Args: { metadata?: Json; subject_id: string; subject_type: string }
        Returns: string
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
      plot_status: "available" | "reserved" | "sold" | "not_released"
      property_status:
        | "draft"
        | "pending_validation"
        | "verified"
        | "rejected"
        | "tokenized"
        | "pending"
        | "under_validation"
        | "listed"
      property_type: "residential" | "commercial" | "industrial" | "land"
      ream_contract_status: "draft" | "executed" | "cancelled"
      ream_intent_source: "owner" | "professional"
      ream_offer_status: "pending" | "accepted" | "rejected" | "expired"
      ream_professional_role:
        | "lawyer"
        | "architect"
        | "valuer"
        | "estate_firm"
        | "other"
      ream_token_status: "minted" | "burned" | "suspended"
      ream_validation_status:
        | "pending"
        | "ok"
        | "no"
        | "revisions_required"
        | "validated"
        | "approved"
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
      plot_status: ["available", "reserved", "sold", "not_released"],
      property_status: [
        "draft",
        "pending_validation",
        "verified",
        "rejected",
        "tokenized",
        "pending",
        "under_validation",
        "listed",
      ],
      property_type: ["residential", "commercial", "industrial", "land"],
      ream_contract_status: ["draft", "executed", "cancelled"],
      ream_intent_source: ["owner", "professional"],
      ream_offer_status: ["pending", "accepted", "rejected", "expired"],
      ream_professional_role: [
        "lawyer",
        "architect",
        "valuer",
        "estate_firm",
        "other",
      ],
      ream_token_status: ["minted", "burned", "suspended"],
      ream_validation_status: [
        "pending",
        "ok",
        "no",
        "revisions_required",
        "validated",
        "approved",
      ],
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
