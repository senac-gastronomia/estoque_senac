import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

// CLIENTE ADMINISTRATIVO
// Exclusivo do backend
const connAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY,
    {
        auth: {
            autoRefreshToken: false,
            detectSessionInUrl: false,
            persistSession: false
        }
    }
);

// CLIENTE COMUM
// Utilizado para autenticação e operações públicas
const conn = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_KEY
);

// Exportações
export { connAdmin };
export default conn;
