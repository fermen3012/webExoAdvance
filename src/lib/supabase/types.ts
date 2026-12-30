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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      brain_campaigns: {
        Row: {
          created_at: string
          description: string | null
          exclusion_criteria: NonNullable<Json>
          id: string
          inclusion_criteria: NonNullable<Json>
          name: string
          niche_config: NonNullable<Json>
          send_params: NonNullable<Json>
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          exclusion_criteria?: NonNullable<Json>
          id?: string
          inclusion_criteria?: NonNullable<Json>
          name: string
          niche_config?: NonNullable<Json>
          send_params?: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          exclusion_criteria?: NonNullable<Json>
          id?: string
          inclusion_criteria?: NonNullable<Json>
          name?: string
          niche_config?: NonNullable<Json>
          send_params?: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      brain_clients: {
        Row: {
          billing_cycle: string
          city: string | null
          company_name: string
          contact_name: string
          created_at: string
          email: string
          id: string
          lead_id: string | null
          metadata: NonNullable<Json>
          mrr_cents: number
          next_billing_date: string | null
          notes: string | null
          phone: string | null
          plan_name: string | null
          project_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          billing_cycle?: string
          city?: string | null
          company_name: string
          contact_name: string
          created_at?: string
          email: string
          id?: string
          lead_id?: string | null
          metadata?: NonNullable<Json>
          mrr_cents?: number
          next_billing_date?: string | null
          notes?: string | null
          phone?: string | null
          plan_name?: string | null
          project_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          billing_cycle?: string
          city?: string | null
          company_name?: string
          contact_name?: string
          created_at?: string
          email?: string
          id?: string
          lead_id?: string | null
          metadata?: NonNullable<Json>
          mrr_cents?: number
          next_billing_date?: string | null
          notes?: string | null
          phone?: string | null
          plan_name?: string | null
          project_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "brain_clients_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "brain_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brain_clients_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "brain_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      brain_documents: {
        Row: {
          amount_paid_cents: number
          banner_badge: string | null
          banner_subtitle: string | null
          banner_title: string | null
          client_email: string | null
          client_id: string | null
          client_name: string
          client_phone: string | null
          commercial_terms: NonNullable<Json>
          created_at: string
          currency: string
          delivery_model: string | null
          doc_number: string
          doc_type: string
          due_date: string | null
          id: string
          issue_date: string
          items: NonNullable<Json>
          lead_id: string | null
          notes_highlight_body: string | null
          notes_highlight_title: string | null
          payments: NonNullable<Json>
          project_title: string | null
          recurring_note: string | null
          rep_email: string
          rep_location: string
          rep_name: string
          rep_phone: string
          status: string
          subtotal_cents: number
          tax_cents: number
          total_cents: number
          updated_at: string
          validity_days: number
        }
        ComputedFields: never
        Insert: {
          amount_paid_cents?: number
          banner_badge?: string | null
          banner_subtitle?: string | null
          banner_title?: string | null
          client_email?: string | null
          client_id?: string | null
          client_name: string
          client_phone?: string | null
          commercial_terms?: NonNullable<Json>
          created_at?: string
          currency?: string
          delivery_model?: string | null
          doc_number: string
          doc_type?: string
          due_date?: string | null
          id?: string
          issue_date?: string
          items?: NonNullable<Json>
          lead_id?: string | null
          notes_highlight_body?: string | null
          notes_highlight_title?: string | null
          payments?: NonNullable<Json>
          project_title?: string | null
          recurring_note?: string | null
          rep_email?: string
          rep_location?: string
          rep_name?: string
          rep_phone?: string
          status?: string
          subtotal_cents?: number
          tax_cents?: number
          total_cents?: number
          updated_at?: string
          validity_days?: number
        }
        Update: {
          amount_paid_cents?: number
          banner_badge?: string | null
          banner_subtitle?: string | null
          banner_title?: string | null
          client_email?: string | null
          client_id?: string | null
          client_name?: string
          client_phone?: string | null
          commercial_terms?: NonNullable<Json>
          created_at?: string
          currency?: string
          delivery_model?: string | null
          doc_number?: string
          doc_type?: string
          due_date?: string | null
          id?: string
          issue_date?: string
          items?: NonNullable<Json>
          lead_id?: string | null
          notes_highlight_body?: string | null
          notes_highlight_title?: string | null
          payments?: NonNullable<Json>
          project_title?: string | null
          recurring_note?: string | null
          rep_email?: string
          rep_location?: string
          rep_name?: string
          rep_phone?: string
          status?: string
          subtotal_cents?: number
          tax_cents?: number
          total_cents?: number
          updated_at?: string
          validity_days?: number
        }
        Relationships: [
          {
            foreignKeyName: "brain_documents_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "brain_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brain_documents_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "brain_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      brain_marketing_campaigns: {
        Row: {
          ad_copies: NonNullable<Json>
          channel: string
          created_at: string
          followup_sequence: NonNullable<Json>
          id: string
          language: string
          name: string
          notes: string | null
          reel_script: NonNullable<Json>
          service_slug: string
          status: string
          target_city: string
          updated_at: string
          utm_url: string
        }
        ComputedFields: never
        Insert: {
          ad_copies?: NonNullable<Json>
          channel?: string
          created_at?: string
          followup_sequence?: NonNullable<Json>
          id?: string
          language?: string
          name: string
          notes?: string | null
          reel_script?: NonNullable<Json>
          service_slug: string
          status?: string
          target_city?: string
          updated_at?: string
          utm_url: string
        }
        Update: {
          ad_copies?: NonNullable<Json>
          channel?: string
          created_at?: string
          followup_sequence?: NonNullable<Json>
          id?: string
          language?: string
          name?: string
          notes?: string | null
          reel_script?: NonNullable<Json>
          service_slug?: string
          status?: string
          target_city?: string
          updated_at?: string
          utm_url?: string
        }
        Relationships: []
      }
      brain_email_logs: {
        Row: {
          campaign_id: string | null
          created_at: string
          draft_body: string
          draft_subject: string
          final_body: string | null
          final_subject: string | null
          gate_check_result: NonNullable<Json>
          id: string
          message_id: string | null
          prospect_id: string
          recipient_email: string
          sender_email: string | null
          sent_at: string | null
          status: string
          step_number: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          created_at?: string
          draft_body: string
          draft_subject: string
          final_body?: string | null
          final_subject?: string | null
          gate_check_result?: NonNullable<Json>
          id?: string
          message_id?: string | null
          prospect_id: string
          recipient_email: string
          sender_email?: string | null
          sent_at?: string | null
          status?: string
          step_number?: number
          updated_at?: string
        }
        Update: {
          campaign_id?: string | null
          created_at?: string
          draft_body?: string
          draft_subject?: string
          final_body?: string | null
          final_subject?: string | null
          gate_check_result?: NonNullable<Json>
          id?: string
          message_id?: string | null
          prospect_id?: string
          recipient_email?: string
          sender_email?: string | null
          sent_at?: string | null
          status?: string
          step_number?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "brain_email_logs_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "brain_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brain_email_logs_prospect_id_fkey"
            columns: ["prospect_id"]
            isOneToOne: false
            referencedRelation: "brain_prospects"
            referencedColumns: ["id"]
          },
        ]
      }
      brain_interactions: {
        Row: {
          ai_score: number | null
          content: string
          created_at: string
          id: string
          lead_id: string | null
          metadata: NonNullable<Json>
          sentiment: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          ai_score?: number | null
          content: string
          created_at?: string
          id?: string
          lead_id?: string | null
          metadata?: NonNullable<Json>
          sentiment?: string | null
          type?: string
        }
        Update: {
          ai_score?: number | null
          content?: string
          created_at?: string
          id?: string
          lead_id?: string | null
          metadata?: NonNullable<Json>
          sentiment?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "brain_interactions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "brain_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      brain_leads: {
        Row: {
          company: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          message: string
          notes: string | null
          phone: string | null
          service: string
          source: string
          status: string
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          message: string
          notes?: string | null
          phone?: string | null
          service: string
          source?: string
          status?: string
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          message?: string
          notes?: string | null
          phone?: string | null
          service?: string
          source?: string
          status?: string
        }
        Relationships: []
      }
      brain_merchant_integrations: {
        Row: {
          created_at: string
          encrypted_credentials: string
          id: string
          last_error: string | null
          last_synced_at: string | null
          merchant_account_id: string | null
          provider: string
          restaurant_id: string
          settings: NonNullable<Json>
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          encrypted_credentials: string
          id?: string
          last_error?: string | null
          last_synced_at?: string | null
          merchant_account_id?: string | null
          provider: string
          restaurant_id: string
          settings?: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          encrypted_credentials?: string
          id?: string
          last_error?: string | null
          last_synced_at?: string | null
          merchant_account_id?: string | null
          provider?: string
          restaurant_id?: string
          settings?: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      brain_projects: {
        Row: {
          category: string
          created_at: string
          description: string | null
          health_status: string
          id: string
          metadata: NonNullable<Json>
          monthly_cost_cents: number
          monthly_revenue_cents: number
          name: string
          production_url: string | null
          slug: string
          status: string
          updated_at: string
          webhook_secret_hint: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          health_status?: string
          id?: string
          metadata?: NonNullable<Json>
          monthly_cost_cents?: number
          monthly_revenue_cents?: number
          name: string
          production_url?: string | null
          slug: string
          status?: string
          updated_at?: string
          webhook_secret_hint?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          health_status?: string
          id?: string
          metadata?: NonNullable<Json>
          monthly_cost_cents?: number
          monthly_revenue_cents?: number
          name?: string
          production_url?: string | null
          slug?: string
          status?: string
          updated_at?: string
          webhook_secret_hint?: string | null
        }
        Relationships: []
      }
      brain_prospects: {
        Row: {
          campaign_id: string | null
          company_name: string | null
          contact_name: string | null
          created_at: string
          domain: string
          email: string | null
          email_status: string
          id: string
          personalization_notes: string | null
          priority_tier: string
          role: string | null
          score: number
          scrape_metadata: NonNullable<Json>
          signals: NonNullable<Json>
          status: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          company_name?: string | null
          contact_name?: string | null
          created_at?: string
          domain: string
          email?: string | null
          email_status?: string
          id?: string
          personalization_notes?: string | null
          priority_tier?: string
          role?: string | null
          score?: number
          scrape_metadata?: NonNullable<Json>
          signals?: NonNullable<Json>
          status?: string
          updated_at?: string
          url: string
        }
        Update: {
          campaign_id?: string | null
          company_name?: string | null
          contact_name?: string | null
          created_at?: string
          domain?: string
          email?: string | null
          email_status?: string
          id?: string
          personalization_notes?: string | null
          priority_tier?: string
          role?: string | null
          score?: number
          scrape_metadata?: NonNullable<Json>
          signals?: NonNullable<Json>
          status?: string
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "brain_prospects_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "brain_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      brain_reminders: {
        Row: {
          category: string
          client_id: string | null
          completed_at: string | null
          created_at: string
          description: string | null
          due_at: string
          id: string
          lead_id: string | null
          notified_at: string | null
          notify_channel: string
          priority: string
          project_id: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          client_id?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_at: string
          id?: string
          lead_id?: string | null
          notified_at?: string | null
          notify_channel?: string
          priority?: string
          project_id?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          client_id?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          due_at?: string
          id?: string
          lead_id?: string | null
          notified_at?: string | null
          notify_channel?: string
          priority?: string
          project_id?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "brain_reminders_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "brain_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brain_reminders_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "brain_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brain_reminders_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "brain_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      brain_signal_observations: {
        Row: {
          category: string
          collector: string
          company_domain: string
          confidence: number
          created_at: string
          id: string
          prospect_id: string
          signal_code: string
          value_num: number | null
          value_text: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          collector: string
          company_domain: string
          confidence?: number
          created_at?: string
          id?: string
          prospect_id: string
          signal_code: string
          value_num?: number | null
          value_text?: string | null
        }
        Update: {
          category?: string
          collector?: string
          company_domain?: string
          confidence?: number
          created_at?: string
          id?: string
          prospect_id?: string
          signal_code?: string
          value_num?: number | null
          value_text?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "brain_signal_observations_prospect_id_fkey"
            columns: ["prospect_id"]
            isOneToOne: false
            referencedRelation: "brain_prospects"
            referencedColumns: ["id"]
          },
        ]
      }
      exo_legal_acceptances: {
        Row: {
          accepted_at: string
          accepted_locale: string
          consent_method: string
          document_sha256: string
          document_type: string
          document_version: string
          id: string
          invitation_id: string | null
          ip_address: string | null
          tenant_id: string
          user_agent: string | null
          user_email: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          accepted_locale: string
          consent_method?: string
          document_sha256: string
          document_type?: string
          document_version: string
          id?: string
          invitation_id?: string | null
          ip_address?: string | null
          tenant_id: string
          user_agent?: string | null
          user_email: string
          user_id: string
        }
        Update: {
          accepted_at?: string
          accepted_locale?: string
          consent_method?: string
          document_sha256?: string
          document_type?: string
          document_version?: string
          id?: string
          invitation_id?: string | null
          ip_address?: string | null
          tenant_id?: string
          user_agent?: string | null
          user_email?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exo_legal_acceptances_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "exo_owner_invitations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exo_legal_acceptances_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "exo_tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exo_legal_acceptances_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "exo_user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      exo_memberships: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          role: string
          tenant_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          role?: string
          tenant_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          role?: string
          tenant_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exo_memberships_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "exo_tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exo_memberships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "exo_user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      exo_menu_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          schedule_id: string | null
          sort_order: number
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          schedule_id?: string | null
          sort_order?: number
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          schedule_id?: string | null
          sort_order?: number
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exo_menu_categories_schedule_tenant_fkey"
            columns: ["schedule_id", "tenant_id"]
            isOneToOne: false
            referencedRelation: "exo_menu_schedules"
            referencedColumns: ["id", "tenant_id"]
          },
          {
            foreignKeyName: "exo_menu_categories_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "exo_tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      exo_menu_items: {
        Row: {
          badge_label: string | null
          calories: number | null
          category_id: string
          compare_at_price: number | null
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_available: boolean
          is_featured: boolean
          name: string
          price: number
          schedule_id: string | null
          sort_order: number
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          badge_label?: string | null
          calories?: number | null
          category_id: string
          compare_at_price?: number | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean
          is_featured?: boolean
          name: string
          price: number
          schedule_id?: string | null
          sort_order?: number
          tenant_id: string
          updated_at?: string
        }
        Update: {
          badge_label?: string | null
          calories?: number | null
          category_id?: string
          compare_at_price?: number | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean
          is_featured?: boolean
          name?: string
          price?: number
          schedule_id?: string | null
          sort_order?: number
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exo_menu_items_category_tenant_fkey"
            columns: ["category_id", "tenant_id"]
            isOneToOne: false
            referencedRelation: "exo_menu_categories"
            referencedColumns: ["id", "tenant_id"]
          },
          {
            foreignKeyName: "exo_menu_items_schedule_tenant_fkey"
            columns: ["schedule_id", "tenant_id"]
            isOneToOne: false
            referencedRelation: "exo_menu_schedules"
            referencedColumns: ["id", "tenant_id"]
          },
          {
            foreignKeyName: "exo_menu_items_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "exo_tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      exo_menu_schedules: {
        Row: {
          created_at: string
          days_of_week: number[]
          end_time: string
          id: string
          is_active: boolean
          name: string
          priority: number
          start_time: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          days_of_week?: number[]
          end_time: string
          id?: string
          is_active?: boolean
          name: string
          priority?: number
          start_time: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          days_of_week?: number[]
          end_time?: string
          id?: string
          is_active?: boolean
          name?: string
          priority?: number
          start_time?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exo_menu_schedules_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "exo_tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      exo_owner_invitations: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          created_at: string
          created_by: string | null
          expires_at: string
          id: string
          tenant_id: string
          token_hash: string
          token_hint: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          created_by?: string | null
          expires_at: string
          id?: string
          tenant_id: string
          token_hash: string
          token_hint: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          created_by?: string | null
          expires_at?: string
          id?: string
          tenant_id?: string
          token_hash?: string
          token_hint?: string
        }
        Relationships: [
          {
            foreignKeyName: "exo_owner_invitations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "exo_tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      exo_qr_links: {
        Row: {
          code: string
          created_at: string
          destination_path: string
          id: string
          is_active: boolean
          label: string
          last_scanned_at: string | null
          location_tag: string
          scan_count: number
          target_url: string | null
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          destination_path?: string
          id?: string
          is_active?: boolean
          label: string
          last_scanned_at?: string | null
          location_tag?: string
          scan_count?: number
          target_url?: string | null
          tenant_id: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          destination_path?: string
          id?: string
          is_active?: boolean
          label?: string
          last_scanned_at?: string | null
          location_tag?: string
          scan_count?: number
          target_url?: string | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exo_qr_links_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "exo_tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      exo_screens: {
        Row: {
          access_token_hash: string
          created_at: string
          id: string
          is_active: boolean
          last_seen_at: string | null
          layout_mode: string
          location_label: string | null
          name: string
          realtime_topic: string
          revoked_at: string | null
          rotation_interval_sec: number
          tenant_id: string
          token_hint: string
          token_rotated_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token_hash: string
          created_at?: string
          id?: string
          is_active?: boolean
          last_seen_at?: string | null
          layout_mode?: string
          location_label?: string | null
          name: string
          realtime_topic?: string
          revoked_at?: string | null
          rotation_interval_sec?: number
          tenant_id: string
          token_hint: string
          token_rotated_at?: string
          updated_at?: string
        }
        Update: {
          access_token_hash?: string
          created_at?: string
          id?: string
          is_active?: boolean
          last_seen_at?: string | null
          layout_mode?: string
          location_label?: string | null
          name?: string
          realtime_topic?: string
          revoked_at?: string | null
          rotation_interval_sec?: number
          tenant_id?: string
          token_hint?: string
          token_rotated_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exo_screens_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "exo_tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      exo_service_packages: {
        Row: {
          badge_label: string | null
          base_price: number | null
          category: string
          created_at: string
          duration_label: string
          features: string[]
          id: string
          image_url: string | null
          is_active: boolean
          is_featured: boolean
          item_type: string
          name: string
          prices_by_vehicle: NonNullable<Json>
          pricing_mode: string
          slug: string
          sort_order: number
          tagline: string
          tenant_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          badge_label?: string | null
          base_price?: number | null
          category?: string
          created_at?: string
          duration_label?: string
          features?: string[]
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_featured?: boolean
          item_type?: string
          name: string
          prices_by_vehicle?: NonNullable<Json>
          pricing_mode?: string
          slug: string
          sort_order?: number
          tagline?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          badge_label?: string | null
          base_price?: number | null
          category?: string
          created_at?: string
          duration_label?: string
          features?: string[]
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_featured?: boolean
          item_type?: string
          name?: string
          prices_by_vehicle?: NonNullable<Json>
          pricing_mode?: string
          slug?: string
          sort_order?: number
          tagline?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exo_service_packages_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "exo_tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      exo_super_admin_allowlist: {
        Row: {
          created_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
        }
        Update: {
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      exo_tenant_leads: {
        Row: {
          created_at: string
          full_name: string
          id: string
          metadata: NonNullable<Json>
          notes: string | null
          phone: string
          reference_code: string
          service_slug: string
          source_channel: string
          status: string
          tenant_id: string
          updated_at: string
          vehicle_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name: string
          id?: string
          metadata?: NonNullable<Json>
          notes?: string | null
          phone: string
          reference_code: string
          service_slug: string
          source_channel?: string
          status?: string
          tenant_id: string
          updated_at?: string
          vehicle_type: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          metadata?: NonNullable<Json>
          notes?: string | null
          phone?: string
          reference_code?: string
          service_slug?: string
          source_channel?: string
          status?: string
          tenant_id?: string
          updated_at?: string
          vehicle_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "exo_tenant_leads_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "exo_tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      exo_tenants: {
        Row: {
          brand_accent_hex: string
          contact_address: string | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          currency_code: string
          id: string
          internal_notes: string | null
          is_active: boolean
          items_per_screen: number
          logo_url: string | null
          max_screens: number
          name: string
          slug: string
          timezone: string
          updated_at: string
          virtual_rotation_sec: number
          virtual_screens: number
        }
        ComputedFields: never
        Insert: {
          brand_accent_hex?: string
          contact_address?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          currency_code?: string
          id?: string
          internal_notes?: string | null
          is_active?: boolean
          items_per_screen?: number
          logo_url?: string | null
          max_screens?: number
          name: string
          slug: string
          timezone?: string
          updated_at?: string
          virtual_rotation_sec?: number
          virtual_screens?: number
        }
        Update: {
          brand_accent_hex?: string
          contact_address?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          currency_code?: string
          id?: string
          internal_notes?: string | null
          is_active?: boolean
          items_per_screen?: number
          logo_url?: string | null
          max_screens?: number
          name?: string
          slug?: string
          timezone?: string
          updated_at?: string
          virtual_rotation_sec?: number
          virtual_screens?: number
        }
        Relationships: []
      }
      exo_user_profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
          is_active: boolean
          system_role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          is_active?: boolean
          system_role?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          is_active?: boolean
          system_role?: string
          updated_at?: string
        }
        Relationships: []
      }
      web_analytics_access: {
        Row: {
          key_hash: string
          site_slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          key_hash: string
          site_slug: string
          updated_at?: string
        }
        Update: {
          key_hash?: string
          site_slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      web_analytics_events: {
        Row: {
          created_at: string
          device_type: string | null
          event_type: string
          id: string
          item_name: string | null
          locale: string | null
          path: string
          referrer_host: string | null
          session_hash: string | null
          site_slug: string
          source_location: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_type?: string | null
          event_type: string
          id?: string
          item_name?: string | null
          locale?: string | null
          path: string
          referrer_host?: string | null
          session_hash?: string | null
          site_slug: string
          source_location?: string | null
        }
        Update: {
          created_at?: string
          device_type?: string | null
          event_type?: string
          id?: string
          item_name?: string | null
          locale?: string | null
          path?: string
          referrer_host?: string | null
          session_hash?: string | null
          site_slug?: string
          source_location?: string | null
        }
        Relationships: []
      }
      web_leads: {
        Row: {
          company_name: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          message: string | null
          metadata: NonNullable<Json>
          phone: string | null
          site_slug: string
          source_url: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          message?: string | null
          metadata?: NonNullable<Json>
          phone?: string | null
          site_slug: string
          source_url?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          company_name?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          message?: string | null
          metadata?: NonNullable<Json>
          phone?: string | null
          site_slug?: string
          source_url?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      web_sites: {
        Row: {
          client_name: string | null
          cors_origins: string[]
          created_at: string
          domain: string | null
          id: string
          is_active: boolean
          metadata: NonNullable<Json>
          notify_email: string | null
          notify_phone: string | null
          site_name: string
          site_slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_name?: string | null
          cors_origins?: string[]
          created_at?: string
          domain?: string | null
          id?: string
          is_active?: boolean
          metadata?: NonNullable<Json>
          notify_email?: string | null
          notify_phone?: string | null
          site_name: string
          site_slug: string
          updated_at?: string
        }
        Update: {
          client_name?: string | null
          cors_origins?: string[]
          created_at?: string
          domain?: string | null
          id?: string
          is_active?: boolean
          metadata?: NonNullable<Json>
          notify_email?: string | null
          notify_phone?: string | null
          site_name?: string
          site_slug?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      exo_has_tenant_access: { Args: { p_tenant_id: string }; Returns: boolean }
      exo_is_super_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      exo_is_tenant_member: { Args: { p_tenant_id: string }; Returns: boolean }
      exo_resolve_public_menu_by_slug: {
        Args: { p_slug: string }
        Returns: Json
      }
      exo_resolve_tv_screen_by_token_hash: {
        Args: { p_token_hash: string }
        Returns: Json
      }
      exo_rotate_screen_access_token: {
        Args: {
          p_new_token_hash: string
          p_new_token_hint: string
          p_screen_id: string
        }
        Returns: {
          access_token_hash: string
          created_at: string
          id: string
          is_active: boolean
          last_seen_at: string | null
          layout_mode: string
          location_label: string | null
          name: string
          realtime_topic: string
          revoked_at: string | null
          rotation_interval_sec: number
          tenant_id: string
          token_hint: string
          token_rotated_at: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "exo_screens"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_web_analytics_summary: {
        Args: { p_access_key?: string; p_days?: number; p_site_slug: string }
        Returns: Json
      }
      record_exo_qr_scan: {
        Args: { p_code: string }
        Returns: {
          destination_path: string
          scan_count: number
          tenant_slug: string
        }[]
      }
      record_exo_qr_scan_v2: {
        Args: { p_code: string }
        Returns: {
          destination_path: string
          scan_count: number
          target_url: string
          tenant_slug: string
        }[]
      }
      submit_exo_tenant_lead: {
        Args: {
          p_full_name: string
          p_metadata?: Json
          p_phone: string
          p_reference_code: string
          p_service_slug: string
          p_source_channel?: string
          p_tenant_slug: string
          p_vehicle_type: string
        }
        Returns: {
          created_at: string
          lead_id: string
          reference_code: string
        }[]
      }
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
