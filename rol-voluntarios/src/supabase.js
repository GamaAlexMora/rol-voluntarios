// src/supabase.js
import { createClient } from '@supabase/supabase-js'

// Aquí le decimos a Vite que busque nuestras llaves en el archivo .env.local
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Esta es la conexión oficial. La "exportamos" para poder usarla en App.jsx
export const supabase = createClient(supabaseUrl, supabaseAnonKey)