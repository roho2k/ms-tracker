export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          display_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string | null;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      gmail_tokens: {
        Row: {
          id: string;
          user_id: string;
          access_token: string;
          refresh_token: string | null;
          token_expires_at: string | null;
          scopes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          access_token: string;
          refresh_token?: string | null;
          token_expires_at?: string | null;
          scopes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          access_token?: string;
          refresh_token?: string | null;
          token_expires_at?: string | null;
          scopes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      filter_rules: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          sender_filter: string | null;
          subject_keywords: string[] | null;
          label_ids: string[] | null;
          date_from: string | null;
          date_to: string | null;
          has_attachment: boolean | null;
          gmail_query_override: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          sender_filter?: string | null;
          subject_keywords?: string[] | null;
          label_ids?: string[] | null;
          date_from?: string | null;
          date_to?: string | null;
          has_attachment?: boolean | null;
          gmail_query_override?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          sender_filter?: string | null;
          subject_keywords?: string[] | null;
          label_ids?: string[] | null;
          date_from?: string | null;
          date_to?: string | null;
          has_attachment?: boolean | null;
          gmail_query_override?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      scrape_jobs: {
        Row: {
          id: string;
          user_id: string;
          filter_rule_id: string;
          status: "pending" | "running" | "completed" | "failed";
          total_messages: number;
          processed_messages: number;
          error_message: string | null;
          started_at: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          filter_rule_id: string;
          status?: "pending" | "running" | "completed" | "failed";
          total_messages?: number;
          processed_messages?: number;
          error_message?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          filter_rule_id?: string;
          status?: "pending" | "running" | "completed" | "failed";
          total_messages?: number;
          processed_messages?: number;
          error_message?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      scraped_emails: {
        Row: {
          id: string;
          user_id: string;
          scrape_job_id: string;
          gmail_message_id: string;
          thread_id: string | null;
          subject: string | null;
          sender: string | null;
          recipient: string | null;
          date: string | null;
          body_text: string | null;
          body_html: string | null;
          labels: string[] | null;
          raw_headers: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          scrape_job_id: string;
          gmail_message_id: string;
          thread_id?: string | null;
          subject?: string | null;
          sender?: string | null;
          recipient?: string | null;
          date?: string | null;
          body_text?: string | null;
          body_html?: string | null;
          labels?: string[] | null;
          raw_headers?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          scrape_job_id?: string;
          gmail_message_id?: string;
          thread_id?: string | null;
          subject?: string | null;
          sender?: string | null;
          recipient?: string | null;
          date?: string | null;
          body_text?: string | null;
          body_html?: string | null;
          labels?: string[] | null;
          raw_headers?: Json | null;
          created_at?: string;
        };
        Relationships: [];
      };
      parsed_records: {
        Row: {
          id: string;
          user_id: string;
          scraped_email_id: string;
          scrape_job_id: string;
          order_id: string | null;
          order_date: string | null;
          amount: number | null;
          currency: string | null;
          status: string | null;
          vendor: string | null;
          tracking_number: string | null;
          description: string | null;
          custom_fields: Json | null;
          confidence_score: number | null;
          is_manually_edited: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          scraped_email_id: string;
          scrape_job_id: string;
          order_id?: string | null;
          order_date?: string | null;
          amount?: number | null;
          currency?: string | null;
          status?: string | null;
          vendor?: string | null;
          tracking_number?: string | null;
          description?: string | null;
          custom_fields?: Json | null;
          confidence_score?: number | null;
          is_manually_edited?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          scraped_email_id?: string;
          scrape_job_id?: string;
          order_id?: string | null;
          order_date?: string | null;
          amount?: number | null;
          currency?: string | null;
          status?: string | null;
          vendor?: string | null;
          tracking_number?: string | null;
          description?: string | null;
          custom_fields?: Json | null;
          confidence_score?: number | null;
          is_manually_edited?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
