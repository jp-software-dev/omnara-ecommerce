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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      addresses: {
        Row: {
          city: string
          country: string
          created_at: string
          id: string
          is_default: boolean
          label: string | null
          line1: string
          line2: string | null
          phone: string | null
          postal_code: string
          recipient_name: string
          state: string
          type: string
          user_id: string
        }
        Insert: {
          city: string
          country?: string
          created_at?: string
          id?: string
          is_default?: boolean
          label?: string | null
          line1: string
          line2?: string | null
          phone?: string | null
          postal_code: string
          recipient_name: string
          state: string
          type?: string
          user_id: string
        }
        Update: {
          city?: string
          country?: string
          created_at?: string
          id?: string
          is_default?: boolean
          label?: string | null
          line1?: string
          line2?: string | null
          phone?: string | null
          postal_code?: string
          recipient_name?: string
          state?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "addresses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_audit_log: {
        Row: {
          action: string
          actor_id: string | null
          changes: Json
          created_at: string
          id: number
          record_id: string
          table_name: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          changes?: Json
          created_at?: string
          id?: never
          record_id: string
          table_name: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          changes?: Json
          created_at?: string
          id?: never
          record_id?: string
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      app_settings: {
        Row: {
          commission_bps: number
          demo_payments_enabled: boolean
          free_shipping_threshold_mxn_cents: number
          id: number
          updated_at: string
          usd_exchange_rate: number
        }
        Insert: {
          commission_bps?: number
          demo_payments_enabled?: boolean
          free_shipping_threshold_mxn_cents?: number
          id?: number
          updated_at?: string
          usd_exchange_rate?: number
        }
        Update: {
          commission_bps?: number
          demo_payments_enabled?: boolean
          free_shipping_threshold_mxn_cents?: number
          id?: number
          updated_at?: string
          usd_exchange_rate?: number
        }
        Relationships: []
      }
      business_coupons: {
        Row: {
          business_id: string
          code: string
          created_at: string
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean
          min_order_cents: number
          times_used: number
          usage_limit: number | null
        }
        Insert: {
          business_id: string
          code: string
          created_at?: string
          discount_type: string
          discount_value: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          min_order_cents?: number
          times_used?: number
          usage_limit?: number | null
        }
        Update: {
          business_id?: string
          code?: string
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          min_order_cents?: number
          times_used?: number
          usage_limit?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "business_coupons_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_ratings"
            referencedColumns: ["business_id"]
          },
          {
            foreignKeyName: "business_coupons_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_follows: {
        Row: {
          business_id: string
          created_at: string
          user_id: string
        }
        Insert: {
          business_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_follows_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_ratings"
            referencedColumns: ["business_id"]
          },
          {
            foreignKeyName: "business_follows_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_follows_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      businesses: {
        Row: {
          banner_url: string | null
          city: string | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          is_official: boolean
          logo_url: string | null
          name: string
          owner_id: string
          return_shipping_paid_by: string
          return_window_days: number
          seller_type: string
          shipping_cost_mxn_cents: number | null
          shipping_prep_days_max: number
          shipping_prep_days_min: number
          slug: string
          state: string | null
          tagline: string | null
          updated_at: string
          website_url: string | null
          verified_at: string | null
        }
        Insert: {
          banner_url?: string | null
          city?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_official?: boolean
          logo_url?: string | null
          name: string
          owner_id: string
          return_shipping_paid_by?: string
          return_window_days?: number
          seller_type?: string
          shipping_cost_mxn_cents?: number | null
          shipping_prep_days_max?: number
          shipping_prep_days_min?: number
          slug: string
          state?: string | null
          tagline?: string | null
          updated_at?: string
          website_url?: string | null
          verified_at?: string | null
        }
        Update: {
          banner_url?: string | null
          city?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_official?: boolean
          logo_url?: string | null
          name?: string
          owner_id?: string
          return_shipping_paid_by?: string
          return_window_days?: number
          seller_type?: string
          shipping_cost_mxn_cents?: number | null
          shipping_prep_days_max?: number
          shipping_prep_days_min?: number
          slug?: string
          state?: string | null
          tagline?: string | null
          updated_at?: string
          website_url?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "businesses_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cart_items: {
        Row: {
          cart_id: string
          created_at: string
          id: string
          quantity: number
          variant_id: string
        }
        Insert: {
          cart_id: string
          created_at?: string
          id?: string
          quantity?: number
          variant_id: string
        }
        Update: {
          cart_id?: string
          created_at?: string
          id?: string
          quantity?: number
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_cart_id_fkey"
            columns: ["cart_id"]
            isOneToOne: false
            referencedRelation: "carts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      carts: {
        Row: {
          created_at: string
          currency: string
          id: string
          session_id: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          currency?: string
          id?: string
          session_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          currency?: string
          id?: string
          session_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "carts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          description: Json
          id: string
          name: Json
          parent_id: string | null
          position: number
          slug: string
        }
        Insert: {
          created_at?: string
          description?: Json
          id?: string
          name?: Json
          parent_id?: string | null
          position?: number
          slug: string
        }
        Update: {
          created_at?: string
          description?: Json
          id?: string
          name?: Json
          parent_id?: string | null
          position?: number
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          status: string
          subject: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          status?: string
          subject?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          status?: string
          subject?: string | null
        }
        Relationships: []
      }
      data_requests: {
        Row: {
          admin_note: string | null
          created_at: string
          id: string
          kind: string
          resolved_at: string | null
          resolved_by: string | null
          status: string
          user_id: string
        }
        Insert: {
          admin_note?: string | null
          created_at?: string
          id?: string
          kind?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          admin_note?: string | null
          created_at?: string
          id?: string
          kind?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "data_requests_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "data_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      email_outbox: {
        Row: {
          attempts: number
          created_at: string
          id: string
          last_error: string | null
          next_attempt_at: string
          locale: string
          payload: Json
          sent_at: string | null
          status: string
          template: string
          to_email: string
        }
        Insert: {
          attempts?: number
          created_at?: string
          id?: string
          last_error?: string | null
          next_attempt_at?: string
          locale?: string
          payload?: Json
          sent_at?: string | null
          status?: string
          template: string
          to_email: string
        }
        Update: {
          attempts?: number
          created_at?: string
          id?: string
          last_error?: string | null
          next_attempt_at?: string
          locale?: string
          payload?: Json
          sent_at?: string | null
          status?: string
          template?: string
          to_email?: string
        }
        Relationships: []
      }
      inventory_movements: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          quantity_change: number
          reason: string
          variant_id: string
          warehouse_id: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          quantity_change: number
          reason: string
          variant_id: string
          warehouse_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          quantity_change?: number
          reason?: string
          variant_id?: string
          warehouse_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_movements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      mx_holidays: {
        Row: {
          day: string
          name: string
        }
        Insert: {
          day: string
          name: string
        }
        Update: {
          day?: string
          name?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          sales: boolean
          shipment_updates: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          sales?: boolean
          shipment_updates?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          sales?: boolean
          shipment_updates?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: Json
          created_at: string
          id: string
          kind: string
          link: string | null
          read_at: string | null
          title: Json
          user_id: string
        }
        Insert: {
          body: Json
          created_at?: string
          id?: string
          kind: string
          link?: string | null
          read_at?: string | null
          title: Json
          user_id: string
        }
        Update: {
          body?: Json
          created_at?: string
          id?: string
          kind?: string
          link?: string | null
          read_at?: string | null
          title?: Json
          user_id?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          completed_at: string | null
          delivered_at: string | null
          id: string
          order_id: string
          payout_id: string | null
          product_name_snapshot: Json
          quantity: number
          shipment_id: string | null
          shipped_at: string | null
          tracking_number: string | null
          unit_price_cents: number
          variant_attrs_snapshot: Json
          variant_id: string | null
          vendor_id: string | null
        }
        Insert: {
          completed_at?: string | null
          delivered_at?: string | null
          id?: string
          order_id: string
          payout_id?: string | null
          product_name_snapshot: Json
          quantity: number
          shipment_id?: string | null
          shipped_at?: string | null
          tracking_number?: string | null
          unit_price_cents: number
          variant_attrs_snapshot?: Json
          variant_id?: string | null
          vendor_id?: string | null
        }
        Update: {
          completed_at?: string | null
          delivered_at?: string | null
          id?: string
          order_id?: string
          payout_id?: string | null
          product_name_snapshot?: Json
          quantity?: number
          shipment_id?: string | null
          shipped_at?: string | null
          tracking_number?: string | null
          unit_price_cents?: number
          variant_attrs_snapshot?: Json
          variant_id?: string | null
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_payout_id_fkey"
            columns: ["payout_id"]
            isOneToOne: false
            referencedRelation: "seller_payouts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          store_coupon_id: string | null
          billing_address_id: string | null
          created_at: string
          currency: string
          customer_email: string | null
          demo_token: string | null
          discount_cents: number
          id: string
          order_number: string
          payment_method: string | null
          promo_code: string | null
          shipping_address_id: string | null
          shipping_address_snapshot: Json | null
          shipping_cents: number
          status: string
          stripe_payment_intent_id: string | null
          subtotal_cents: number
          total_cents: number
          tracking_number: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          store_coupon_id?: string | null
          billing_address_id?: string | null
          created_at?: string
          currency?: string
          customer_email?: string | null
          demo_token?: string | null
          discount_cents?: number
          id?: string
          order_number: string
          payment_method?: string | null
          promo_code?: string | null
          shipping_address_id?: string | null
          shipping_address_snapshot?: Json | null
          shipping_cents?: number
          status?: string
          stripe_payment_intent_id?: string | null
          subtotal_cents?: number
          total_cents?: number
          tracking_number?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          store_coupon_id?: string | null
          billing_address_id?: string | null
          created_at?: string
          currency?: string
          customer_email?: string | null
          demo_token?: string | null
          discount_cents?: number
          id?: string
          order_number?: string
          payment_method?: string | null
          promo_code?: string | null
          shipping_address_id?: string | null
          shipping_address_snapshot?: Json | null
          shipping_cents?: number
          status?: string
          stripe_payment_intent_id?: string | null
          subtotal_cents?: number
          total_cents?: number
          tracking_number?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_billing_address_id_fkey"
            columns: ["billing_address_id"]
            isOneToOne: false
            referencedRelation: "addresses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_shipping_address_id_fkey"
            columns: ["shipping_address_id"]
            isOneToOne: false
            referencedRelation: "addresses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          alt_text: string | null
          id: string
          position: number
          product_id: string
          url: string
          variant_id: string | null
        }
        Insert: {
          alt_text?: string | null
          id?: string
          position?: number
          product_id: string
          url: string
          variant_id?: string | null
        }
        Update: {
          alt_text?: string | null
          id?: string
          position?: number
          product_id?: string
          url?: string
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_images_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_questions: {
        Row: {
          answer: string | null
          answered_at: string | null
          answered_by: string | null
          created_at: string
          id: string
          is_hidden: boolean
          product_id: string
          question: string
          user_id: string
        }
        Insert: {
          answer?: string | null
          answered_at?: string | null
          answered_by?: string | null
          created_at?: string
          id?: string
          is_hidden?: boolean
          product_id: string
          question: string
          user_id: string
        }
        Update: {
          answer?: string | null
          answered_at?: string | null
          answered_by?: string | null
          created_at?: string
          id?: string
          is_hidden?: boolean
          product_id?: string
          question?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_questions_answered_by_fkey"
            columns: ["answered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_questions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_questions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          color: string | null
          created_at: string
          id: string
          low_stock_threshold: number
          price_override_mxn_cents: number | null
          product_id: string
          size: string | null
          sku: string
          stock_quantity: number
          updated_at: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          low_stock_threshold?: number
          price_override_mxn_cents?: number | null
          product_id: string
          size?: string | null
          sku: string
          stock_quantity?: number
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          low_stock_threshold?: number
          price_override_mxn_cents?: number | null
          product_id?: string
          size?: string | null
          sku?: string
          stock_quantity?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          attributes: Json
          base_price_mxn_cents: number
          category_id: string | null
          compare_at_price_mxn_cents: number | null
          condition_note: string | null
          created_at: string
          description_long: Json
          description_short: Json
          id: string
          is_featured: boolean
          item_condition: string
          name: Json
          slug: string
          status: string
          updated_at: string
          vendor_id: string | null
        }
        Insert: {
          attributes?: Json
          base_price_mxn_cents: number
          category_id?: string | null
          compare_at_price_mxn_cents?: number | null
          condition_note?: string | null
          created_at?: string
          description_long?: Json
          description_short?: Json
          id?: string
          is_featured?: boolean
          item_condition?: string
          name?: Json
          slug: string
          status?: string
          updated_at?: string
          vendor_id?: string | null
        }
        Update: {
          attributes?: Json
          base_price_mxn_cents?: number
          category_id?: string | null
          compare_at_price_mxn_cents?: number | null
          condition_note?: string | null
          created_at?: string
          description_long?: Json
          description_short?: Json
          id?: string
          is_featured?: boolean
          item_condition?: string
          name?: Json
          slug?: string
          status?: string
          updated_at?: string
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_vendor_business_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["owner_id"]
          },
          {
            foreignKeyName: "products_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          preferred_currency: string
          preferred_locale: string
          role: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          preferred_currency?: string
          preferred_locale?: string
          role?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          preferred_currency?: string
          preferred_locale?: string
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      promo_codes: {
        Row: {
          code: string
          created_at: string
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean
          min_order_cents: number
          times_used: number
          usage_limit: number | null
        }
        Insert: {
          code: string
          created_at?: string
          discount_type: string
          discount_value: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          min_order_cents?: number
          times_used?: number
          usage_limit?: number | null
        }
        Update: {
          code?: string
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          min_order_cents?: number
          times_used?: number
          usage_limit?: number | null
        }
        Relationships: []
      }
      return_messages: {
        Row: {
          attachment_path: string | null
          author_id: string
          author_role: string
          body: string
          created_at: string
          id: string
          return_id: string
        }
        Insert: {
          attachment_path?: string | null
          author_id: string
          author_role: string
          body: string
          created_at?: string
          id?: string
          return_id: string
        }
        Update: {
          attachment_path?: string | null
          author_id?: string
          author_role?: string
          body?: string
          created_at?: string
          id?: string
          return_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "return_messages_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "return_messages_return_id_fkey"
            columns: ["return_id"]
            isOneToOne: false
            referencedRelation: "return_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      return_requests: {
        Row: {
          created_at: string
          currency: string
          decision_note: string | null
          details: string | null
          id: string
          order_id: string
          order_item_id: string
          priority: string
          reason: string
          refund_amount_cents: number
          resolved_at: string | null
          response_due_at: string | null
          restocked_at: string | null
          status: string
          stripe_refund_id: string | null
          updated_at: string
          user_id: string
          vendor_id: string | null
        }
        Insert: {
          created_at?: string
          currency: string
          decision_note?: string | null
          details?: string | null
          id?: string
          order_id: string
          order_item_id: string
          priority?: string
          reason: string
          refund_amount_cents: number
          resolved_at?: string | null
          response_due_at?: string | null
          restocked_at?: string | null
          status?: string
          stripe_refund_id?: string | null
          updated_at?: string
          user_id: string
          vendor_id?: string | null
        }
        Update: {
          created_at?: string
          currency?: string
          decision_note?: string | null
          details?: string | null
          id?: string
          order_id?: string
          order_item_id?: string
          priority?: string
          reason?: string
          refund_amount_cents?: number
          resolved_at?: string | null
          response_due_at?: string | null
          restocked_at?: string | null
          status?: string
          stripe_refund_id?: string | null
          updated_at?: string
          user_id?: string
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "return_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "return_requests_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: true
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "return_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "return_requests_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          is_hidden: boolean
          is_verified_purchase: boolean
          product_id: string
          rating: number
          title: string | null
          user_id: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          is_hidden?: boolean
          is_verified_purchase?: boolean
          product_id: string
          rating: number
          title?: string | null
          user_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          is_hidden?: boolean
          is_verified_purchase?: boolean
          product_id?: string
          rating?: number
          title?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_applications: {
        Row: {
          city: string | null
          state: string | null
          accepted_terms_at: string | null
          bank_account_last4: string | null
          bank_holder: string | null
          business_name: string
          country: string
          created_at: string
          description: string | null
          document_path: string
          fiscal_address: string | null
          id: string
          legal_name: string | null
          phone: string | null
          rejection_reason: string | null
          representative_name: string | null
          requested_slug: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          seller_type: string
          status: string
          submitted_at: string | null
          tax_id: string | null
          user_id: string
        }
        Insert: {
          city?: string | null
          state?: string | null
          accepted_terms_at?: string | null
          bank_account_last4?: string | null
          bank_holder?: string | null
          business_name: string
          country?: string
          created_at?: string
          description?: string | null
          document_path: string
          fiscal_address?: string | null
          id?: string
          legal_name?: string | null
          phone?: string | null
          rejection_reason?: string | null
          representative_name?: string | null
          requested_slug?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          seller_type?: string
          status?: string
          submitted_at?: string | null
          tax_id?: string | null
          user_id: string
        }
        Update: {
          city?: string | null
          state?: string | null
          accepted_terms_at?: string | null
          bank_account_last4?: string | null
          bank_holder?: string | null
          business_name?: string
          country?: string
          created_at?: string
          description?: string | null
          document_path?: string
          fiscal_address?: string | null
          id?: string
          legal_name?: string | null
          phone?: string | null
          rejection_reason?: string | null
          representative_name?: string | null
          requested_slug?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          seller_type?: string
          status?: string
          submitted_at?: string | null
          tax_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_applications_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_applications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_payouts: {
        Row: {
          adjustments_cents: number
          commission_bps: number
          commission_mxn_cents: number
          created_at: string
          created_by: string | null
          gross_mxn_cents: number
          held_reason: string | null
          id: string
          items_count: number
          net_mxn_cents: number
          reference: string
          status: string
          vendor_id: string
        }
        Insert: {
          adjustments_cents?: number
          commission_bps: number
          commission_mxn_cents: number
          created_at?: string
          created_by?: string | null
          gross_mxn_cents: number
          held_reason?: string | null
          id?: string
          items_count: number
          net_mxn_cents: number
          reference: string
          status?: string
          vendor_id: string
        }
        Update: {
          adjustments_cents?: number
          commission_bps?: number
          commission_mxn_cents?: number
          created_at?: string
          created_by?: string | null
          gross_mxn_cents?: number
          held_reason?: string | null
          id?: string
          items_count?: number
          net_mxn_cents?: number
          reference?: string
          status?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_payouts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_payouts_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      shipment_events: {
        Row: {
          actor_id: string | null
          created_at: string
          id: string
          note: string | null
          occurred_at: string
          shipment_id: string
          source: string
          status: string
        }
        Insert: {
          actor_id?: string | null
          created_at?: string
          id?: string
          note?: string | null
          occurred_at?: string
          shipment_id: string
          source: string
          status: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          id?: string
          note?: string | null
          occurred_at?: string
          shipment_id?: string
          source?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "shipment_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipment_events_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      shipment_incidents: {
        Row: {
          created_at: string
          created_by: string | null
          delay_hours: number | null
          id: string
          kind: string
          note: string | null
          shipment_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          delay_hours?: number | null
          id?: string
          kind: string
          note?: string | null
          shipment_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          delay_hours?: number | null
          id?: string
          kind?: string
          note?: string | null
          shipment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shipment_incidents_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipment_incidents_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      shipment_ratings: {
        Row: {
          comment: string | null
          created_at: string
          rating: number
          shipment_id: string
          user_id: string | null
        }
        Insert: {
          comment?: string | null
          created_at?: string
          rating: number
          shipment_id: string
          user_id?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          rating?: number
          shipment_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shipment_ratings_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: true
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipment_ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      shipment_reminders: {
        Row: {
          created_at: string
          kind: string
          shipment_id: string
        }
        Insert: {
          created_at?: string
          kind: string
          shipment_id: string
        }
        Update: {
          created_at?: string
          kind?: string
          shipment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shipment_reminders_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      shipment_step_rules: {
        Row: {
          business_hours_only: boolean
          from_status: string
          offset_minutes: number
          status: string
        }
        Insert: {
          business_hours_only?: boolean
          from_status: string
          offset_minutes: number
          status: string
        }
        Update: {
          business_hours_only?: boolean
          from_status?: string
          offset_minutes?: number
          status?: string
        }
        Relationships: []
      }
      shipments: {
        Row: {
          discount_cents: number
          shipping_cents: number
          subtotal_cents: number
          total_cents: number
          carrier: string | null
          completed_at: string | null
          created_at: string
          delay_minutes: number
          delivered_at: string | null
          estimated_delivery_at: string | null
          hold_reason: string | null
          hold_until: string | null
          id: string
          on_hold: boolean
          order_id: string
          ship_by: string | null
          shipped_at: string | null
          status: string
          tracking_number: string | null
          updated_at: string
          vendor_id: string | null
        }
        Insert: {
          discount_cents?: number
          shipping_cents?: number
          subtotal_cents?: number
          total_cents?: number
          carrier?: string | null
          completed_at?: string | null
          created_at?: string
          delay_minutes?: number
          delivered_at?: string | null
          estimated_delivery_at?: string | null
          hold_reason?: string | null
          hold_until?: string | null
          id?: string
          on_hold?: boolean
          order_id: string
          ship_by?: string | null
          shipped_at?: string | null
          status?: string
          tracking_number?: string | null
          updated_at?: string
          vendor_id?: string | null
        }
        Update: {
          discount_cents?: number
          shipping_cents?: number
          subtotal_cents?: number
          total_cents?: number
          carrier?: string | null
          completed_at?: string | null
          created_at?: string
          delay_minutes?: number
          delivered_at?: string | null
          estimated_delivery_at?: string | null
          hold_reason?: string | null
          hold_until?: string | null
          id?: string
          on_hold?: boolean
          order_id?: string
          ship_by?: string | null
          shipped_at?: string | null
          status?: string
          tracking_number?: string | null
          updated_at?: string
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shipments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipments_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      shipping_calendar: {
        Row: {
          business_end: string
          business_start: string
          id: number
          timezone: string
          working_days: number[]
        }
        Insert: {
          business_end?: string
          business_start?: string
          id?: number
          timezone?: string
          working_days?: number[]
        }
        Update: {
          business_end?: string
          business_start?: string
          id?: number
          timezone?: string
          working_days?: number[]
        }
        Relationships: []
      }
      stripe_events: {
        Row: { id: string; type: string; payment_intent_id: string | null; received_at: string }
        Insert: { id: string; type: string; payment_intent_id?: string | null; received_at?: string }
        Update: { id?: string; type?: string; payment_intent_id?: string | null; received_at?: string }
        Relationships: []
      }
      warehouses: {
        Row: {
          address: string | null
          created_at: string
          id: string
          is_default: boolean
          name: string
        }
        Insert: {
          address?: string | null
          created_at?: string
          id?: string
          is_default?: boolean
          name: string
        }
        Update: {
          address?: string | null
          created_at?: string
          id?: string
          is_default?: boolean
          name?: string
        }
        Relationships: []
      }
      wishlists: {
        Row: {
          created_at: string
          id: string
          product_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlists_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wishlists_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      business_ratings: {
        Row: {
          avg_rating: number | null
          business_id: string | null
          review_count: number | null
        }
        Relationships: []
      }
      product_ratings: {
        Row: {
          avg_rating: number | null
          product_id: string | null
          review_count: number | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      add_return_message: {
        Args: { p_attachment?: string; p_body: string; p_id: string }
        Returns: undefined
      }
      admin_add_incident: {
        Args: {
          p_delay_hours?: number
          p_kind: string
          p_note?: string
          p_shipment: string
        }
        Returns: string
      }
      admin_force_next_step: { Args: { p_shipment: string }; Returns: string }
      admin_list_users: {
        Args: never
        Returns: {
          created_at: string
          email: string
          full_name: string
          id: string
          role: string
        }[]
      }
      admin_resolve_return: {
        Args: { p_approve: boolean; p_id: string; p_note: string }
        Returns: undefined
      }
      admin_order_payment_intent: { Args: { p_order: string }; Returns: string }
      admin_set_hold: {
        Args: { p_on_hold: boolean; p_reason?: string; p_shipment: string }
        Returns: undefined
      }
      advance_order_shipments: {
        Args: { p_order: string; p_token?: string }
        Returns: number
      }
      answer_question: {
        Args: { p_answer: string; p_id: string }
        Returns: undefined
      }
      approve_seller_application: {
        Args: { p_id: string; p_slug: string }
        Returns: string
      }
      ask_question: {
        Args: { p_product_id: string; p_question: string }
        Returns: string
      }
      best_selling_product_ids: {
        Args: { p_limit?: number }
        Returns: {
          product_id: string
          units: number
        }[]
      }
      business_followers_count: {
        Args: { p_business_id: string }
        Returns: number
      }
      cancel_shipment: {
        Args: { p_shipment: string; p_token?: string }
        Returns: Json
      }
      confirm_delivery: {
        Args: { p_shipment: string; p_token?: string }
        Returns: undefined
      }
      create_checkout_quote: { Args: { p_items: Json; p_currency: string; p_promo: string }; Returns: Json }
      create_simulated_payout: { Args: { p_vendor: string }; Returns: string }
      decide_return: {
        Args: { p_approve: boolean; p_id: string; p_note: string }
        Returns: undefined
      }
      email_scheduler_status: { Args: never; Returns: Json }
      escalate_return: {
        Args: { p_id: string; p_note: string }
        Returns: undefined
      }
      fulfillment_analytics: { Args: { p_days?: number }; Returns: Json }
      get_demo_order: {
        Args: { p_order: string; p_token: string }
        Returns: Json
      }
      mark_notifications_read: { Args: { p_ids?: string[] }; Returns: number }
      mark_return_refunded: {
        Args: { p_id: string; p_refund_id: string }
        Returns: undefined
      }
      moderate_question: {
        Args: { p_hidden: boolean; p_id: string }
        Returns: undefined
      }
      moderate_review: {
        Args: { p_hidden: boolean; p_id: string }
        Returns: undefined
      }
      my_notifications: {
        Args: { p_limit?: number }
        Returns: {
          body: Json
          created_at: string
          id: string
          kind: string
          link: string
          read_at: string
          title: Json
        }[]
      }
      my_unread_notification_count: { Args: never; Returns: number }
      order_ticket: {
        Args: { p_order: string; p_token?: string }
        Returns: Json
      }
      order_ticket_for_email: { Args: { p_order: string }; Returns: Json }
      order_tracking: {
        Args: { p_order: string; p_token?: string }
        Returns: Json
      }
      place_stripe_checkout: { Args: { p_event_id: string; p_quote_id: string; p_order: Json }; Returns: string }
      place_stripe_order: { Args: { p_event_id: string; p_order: Json; p_items: Json }; Returns: string }
      place_demo_order: {
        Args: {
          p_currency: string
          p_email: string
          p_items: Json
          p_promo: string
          p_ship: Json
        }
        Returns: Json
      }
      rate_shipment: {
        Args: {
          p_comment?: string
          p_rating: number
          p_shipment: string
          p_token?: string
        }
        Returns: undefined
      }
      reject_seller_application: {
        Args: { p_id: string; p_reason: string }
        Returns: undefined
      }
      server_create_checkout_quote: { Args: { p_client: string; p_items: Json; p_currency: string; p_promo: string }; Returns: Json }
      server_place_demo_order: { Args: { p_client: string; p_user: string | null; p_items: Json; p_currency: string; p_email: string; p_promo: string; p_ship: Json }; Returns: Json }
      request_account_deletion: { Args: never; Returns: string }
      request_return: {
        Args: { p_details: string; p_order_item_id: string; p_reason: string }
        Returns: string
      }
      resolve_data_request: {
        Args: { p_id: string; p_note: string; p_status: string }
        Returns: undefined
      }
      restock_returned_item: {
        Args: { p_return_id: string }
        Returns: undefined
      }
      retry_failed_emails: { Args: { p_id?: string }; Returns: number }
      save_my_cart: { Args: { p_items: Json }; Returns: undefined }
      seller_balance: { Args: { p_vendor?: string }; Returns: Json }
      seller_sales_by_day: {
        Args: { p_days?: number; p_vendor?: string }
        Returns: { day: string; gross_mxn_cents: number }[]
      }
      shipping_schedule: { Args: never; Returns: Json }
      shipment_timeline: {
        Args: { p_shipment: string }
        Returns: {
          at: string
          done: boolean
          status: string
          step_order: number
        }[]
      }
      submit_contact_message: {
        Args: {
          p_email: string
          p_message: string
          p_name: string
          p_subject: string
        }
        Returns: undefined
      }
      validate_coupon: { Args: { p_code: string; p_lines: Json }; Returns: Json }
      validate_promo_code: {
        Args: { p_code: string; p_subtotal_mxn_cents: number }
        Returns: Json
      }
      vendor_mark_preparing: {
        Args: { p_shipment: string }
        Returns: undefined
      }
      vendor_ship_items: {
        Args: { p_order_id: string; p_tracking: string }
        Returns: undefined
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
