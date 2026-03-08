import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'YOUR_SUPABASE_URL' // Substitua pelo seu URL do Supabase
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY' // Substitua pela sua chave anônima do Supabase

if (!supabaseUrl || supabaseUrl === 'YOUR_SUPABASE_URL') {
  console.log("Supabase URL is not set. Please update src/supabaseClient.ts");
}

if (!supabaseAnonKey || supabaseAnonKey === 'YOUR_SUPABASE_ANON_KEY') {
    console.log("Supabase anon key is not set. Please update src/supabaseClient.ts");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
