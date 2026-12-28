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
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: NonNullable<Json>
          entity: string
          entity_id: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity: string
          entity_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity?: string
          entity_id?: string | null
          id?: string
        }
        Relationships: []
      }
      blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id?: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      book_notes: {
        Row: {
          author_id: string
          book_id: string
          notes: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          book_id: string
          notes?: string
        }
        Update: {
          author_id?: string
          book_id?: string
          notes?: string
        }
        Relationships: [
          {
            foreignKeyName: "book_notes_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "book_notes_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: true
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
        ]
      }
      books: {
        Row: {
          author_id: string
          completion_percent: number | null
          created_at: string
          genre: string
          id: string
          language: string
          secondary_genres: string[]
          short_description: string
          status: Database["public"]["Enums"]["manuscript_status"]
          subtitle: string
          synopsis: string
          target_audience: string
          title: string
          updated_at: string
          visibility: Database["public"]["Enums"]["book_visibility"]
          word_count: number
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          completion_percent?: number | null
          created_at?: string
          genre?: string
          id?: string
          language?: string
          secondary_genres?: string[]
          short_description?: string
          status?: Database["public"]["Enums"]["manuscript_status"]
          subtitle?: string
          synopsis?: string
          target_audience?: string
          title: string
          updated_at?: string
          visibility?: Database["public"]["Enums"]["book_visibility"]
          word_count?: number
        }
        Update: {
          author_id?: string
          completion_percent?: number | null
          created_at?: string
          genre?: string
          id?: string
          language?: string
          secondary_genres?: string[]
          short_description?: string
          status?: Database["public"]["Enums"]["manuscript_status"]
          subtitle?: string
          synopsis?: string
          target_audience?: string
          title?: string
          updated_at?: string
          visibility?: Database["public"]["Enums"]["book_visibility"]
          word_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "books_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      manuscript_access_logs: {
        Row: {
          accessed_at: string
          author_id: string
          book_id: string
          id: string
          organization_id: string
          permission_id: string
          reader_id: string
          version_id: string
        }
        ComputedFields: never
        Insert: {
          accessed_at?: string
          author_id: string
          book_id: string
          id?: string
          organization_id: string
          permission_id: string
          reader_id: string
          version_id: string
        }
        Update: {
          accessed_at?: string
          author_id?: string
          book_id?: string
          id?: string
          organization_id?: string
          permission_id?: string
          reader_id?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "manuscript_access_logs_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manuscript_access_logs_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "manuscript_permissions"
            referencedColumns: ["id"]
          },
        ]
      }
      manuscript_access_requests: {
        Row: {
          author_id: string
          book_id: string
          created_at: string
          decided_at: string | null
          id: string
          interest: string
          material: Database["public"]["Enums"]["material_kind"]
          message: string
          organization_id: string
          purpose: string
          requester_id: string
          status: Database["public"]["Enums"]["access_status"]
        }
        ComputedFields: never
        Insert: {
          author_id: string
          book_id: string
          created_at?: string
          decided_at?: string | null
          id?: string
          interest: string
          material: Database["public"]["Enums"]["material_kind"]
          message?: string
          organization_id: string
          purpose: string
          requester_id: string
          status?: Database["public"]["Enums"]["access_status"]
        }
        Update: {
          author_id?: string
          book_id?: string
          created_at?: string
          decided_at?: string | null
          id?: string
          interest?: string
          material?: Database["public"]["Enums"]["material_kind"]
          message?: string
          organization_id?: string
          purpose?: string
          requester_id?: string
          status?: Database["public"]["Enums"]["access_status"]
        }
        Relationships: [
          {
            foreignKeyName: "manuscript_access_requests_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manuscript_access_requests_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manuscript_access_requests_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manuscript_access_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      manuscript_permissions: {
        Row: {
          author_id: string
          book_id: string
          expires_at: string | null
          granted_at: string
          id: string
          organization_id: string
          purpose: string
          request_id: string
          revoked_at: string | null
          version_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          book_id: string
          expires_at?: string | null
          granted_at?: string
          id?: string
          organization_id: string
          purpose: string
          request_id: string
          revoked_at?: string | null
          version_id: string
        }
        Update: {
          author_id?: string
          book_id?: string
          expires_at?: string | null
          granted_at?: string
          id?: string
          organization_id?: string
          purpose?: string
          request_id?: string
          revoked_at?: string | null
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "manuscript_permissions_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manuscript_permissions_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manuscript_permissions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manuscript_permissions_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "manuscript_access_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manuscript_permissions_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "manuscript_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      manuscript_versions: {
        Row: {
          author_id: string
          book_id: string
          content: string
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["material_kind"]
          label: string
          word_count: number
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          book_id: string
          content: string
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["material_kind"]
          label: string
          word_count?: number
        }
        Update: {
          author_id?: string
          book_id?: string
          content?: string
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["material_kind"]
          label?: string
          word_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "manuscript_versions_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manuscript_versions_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          book_id: string
          created_at: string
          id: string
          recipient_id: string
          request_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          book_id: string
          created_at?: string
          id?: string
          recipient_id: string
          request_id: string
          sender_id: string
        }
        Update: {
          body?: string
          book_id?: string
          created_at?: string
          id?: string
          recipient_id?: string
          request_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "manuscript_access_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          book_id: string | null
          created_at: string
          id: string
          kind: string
          read_at: string | null
          request_id: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          book_id?: string | null
          created_at?: string
          id?: string
          kind: string
          read_at?: string | null
          request_id?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          book_id?: string | null
          created_at?: string
          id?: string
          kind?: string
          read_at?: string | null
          request_id?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          country: string
          created_at: string
          description: string
          genres: string[]
          id: string
          languages: string[]
          manuscript_types: string
          name: string
          owner_id: string
          status: Database["public"]["Enums"]["verification_status"]
          submission_preferences: string
          updated_at: string
          website: string
        }
        ComputedFields: never
        Insert: {
          country?: string
          created_at?: string
          description?: string
          genres?: string[]
          id?: string
          languages?: string[]
          manuscript_types?: string
          name: string
          owner_id: string
          status?: Database["public"]["Enums"]["verification_status"]
          submission_preferences?: string
          updated_at?: string
          website?: string
        }
        Update: {
          country?: string
          created_at?: string
          description?: string
          genres?: string[]
          id?: string
          languages?: string[]
          manuscript_types?: string
          name?: string
          owner_id?: string
          status?: Database["public"]["Enums"]["verification_status"]
          submission_preferences?: string
          updated_at?: string
          website?: string
        }
        Relationships: [
          {
            foreignKeyName: "organizations_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          bio: string
          country: string
          created_at: string
          display_name: string
          experience: string
          genres: string[]
          id: string
          languages: string[]
          public_fields: string[]
          published_works: string
          updated_at: string
          website: string
        }
        ComputedFields: never
        Insert: {
          bio?: string
          country?: string
          created_at?: string
          display_name?: string
          experience?: string
          genres?: string[]
          id: string
          languages?: string[]
          public_fields?: string[]
          published_works?: string
          updated_at?: string
          website?: string
        }
        Update: {
          bio?: string
          country?: string
          created_at?: string
          display_name?: string
          experience?: string
          genres?: string[]
          id?: string
          languages?: string[]
          public_fields?: string[]
          published_works?: string
          updated_at?: string
          website?: string
        }
        Relationships: []
      }
      publisher_verifications: {
        Row: {
          activities: string
          address: string
          applicant_id: string
          business_email: string
          contact_person: string
          country: string
          created_at: string
          decision_note: string
          id: string
          legal_name: string
          organization_id: string
          registration_number: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["verification_status"]
          website: string
        }
        ComputedFields: never
        Insert: {
          activities: string
          address: string
          applicant_id: string
          business_email: string
          contact_person: string
          country: string
          created_at?: string
          decision_note?: string
          id?: string
          legal_name: string
          organization_id: string
          registration_number: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["verification_status"]
          website: string
        }
        Update: {
          activities?: string
          address?: string
          applicant_id?: string
          business_email?: string
          contact_person?: string
          country?: string
          created_at?: string
          decision_note?: string
          id?: string
          legal_name?: string
          organization_id?: string
          registration_number?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["verification_status"]
          website?: string
        }
        Relationships: [
          {
            foreignKeyName: "publisher_verifications_applicant_id_fkey"
            columns: ["applicant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "publisher_verifications_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          id: string
          reason: string
          reported_user_id: string
          reporter_id: string
          request_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reason: string
          reported_user_id: string
          reporter_id?: string
          request_id?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string
          reported_user_id?: string
          reporter_id?: string
          request_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_books: {
        Row: {
          book_id: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          book_id: string
          created_at?: string
          user_id?: string
        }
        Update: {
          book_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_books_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_books_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _audit: {
        Args: {
          _action: string
          _details: Json
          _entity: string
          _entity_id: string
        }
        Returns: undefined
      }
      _notify: {
        Args: {
          _body: string
          _book: string
          _kind: string
          _request: string
          _title: string
          _user: string
        }
        Returns: undefined
      }
      apply_publisher: {
        Args: {
          _activities: string
          _address: string
          _business_email: string
          _contact_person: string
          _country: string
          _legal_name: string
          _registration_number: string
          _website: string
        }
        Returns: string
      }
      author_card: { Args: { _author: string }; Returns: Json }
      decide_request: {
        Args: {
          _approve: boolean
          _days: number
          _request: string
          _version: string
        }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_verified_publisher: { Args: { _uid: string }; Returns: boolean }
      mark_notifications_read: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      my_org: { Args: Record<PropertyKey, never>; Returns: string }
      read_manuscript: { Args: { _version: string }; Returns: Json }
      request_access: {
        Args: {
          _book: string
          _interest: string
          _material: Database["public"]["Enums"]["material_kind"]
          _message: string
          _purpose: string
        }
        Returns: string
      }
      review_publisher: {
        Args: {
          _note: string
          _org: string
          _status: Database["public"]["Enums"]["verification_status"]
        }
        Returns: undefined
      }
      revoke_permission: { Args: { _permission: string }; Returns: undefined }
      send_message: {
        Args: { _body: string; _request: string }
        Returns: string
      }
    }
    Enums: {
      access_status: "requested" | "approved" | "rejected" | "revoked"
      app_role: "writer" | "publisher" | "admin"
      book_visibility: "private" | "discoverable"
      manuscript_status:
        | "idea"
        | "in_progress"
        | "first_draft"
        | "editing"
        | "completed"
        | "seeking_publisher"
        | "under_consideration"
        | "contracted"
        | "withdrawn"
      material_kind: "sample" | "full"
      verification_status:
        | "pending"
        | "verified"
        | "rejected"
        | "suspended"
        | "revoked"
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
    Enums: {
      access_status: ["requested", "approved", "rejected", "revoked"],
      app_role: ["writer", "publisher", "admin"],
      book_visibility: ["private", "discoverable"],
      manuscript_status: [
        "idea",
        "in_progress",
        "first_draft",
        "editing",
        "completed",
        "seeking_publisher",
        "under_consideration",
        "contracted",
        "withdrawn",
      ],
      material_kind: ["sample", "full"],
      verification_status: [
        "pending",
        "verified",
        "rejected",
        "suspended",
        "revoked",
      ],
    },
  },
} as const
