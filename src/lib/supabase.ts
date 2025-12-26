// src/lib/supabase.ts

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// ⚠️ IMPORTANT: Check to ensure env variables are loaded (Vite requirement)
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Supabase URL or Key is undefined. Ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in your .env file."
  );
}

// 🔑 SECURITY CHANGE: Configure Supabase to use Session Storage
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        // This setting ensures the session is stored in the browser's 
        // Session Storage, which is cleared when the tab/window closes.
        storage: sessionStorage,
        
        // Keep these defaults to allow tokens to refresh while the tab is open
        autoRefreshToken: true,
        persistSession: true,
        sessionDuration: 3600 * 8, // Optional: default session duration
    },
});

// Interfaces (Keep these as you provided)
export interface Project {
  id: string;
  title: string;
  description: string;
  image_url: string;
  created_at: string;
  updated_at: string;
  order_index: number;
 external_link?: string | null; 
}
export interface Certificate {
  id: string;
  title: string;
  organization: string;
  image_url: string;
  order_index: number;
  created_at: string;
}

export interface BlogPost {
  id: string;
  title: string;
  description: string;
  image_url: string;
  created_at: string;
  updated_at: string;
  order_index: number;
  // ✅ ADDED: Optional field for external link
  external_link?: string | null; 
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  is_read: boolean;
  created_at: string;
}