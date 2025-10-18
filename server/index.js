import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { createClient } from '@supabase/supabase-js';

// Env config
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
const PORT = process.env.PORT || 3001;

if (!SUPABASE_URL) {
  console.error('Missing env: SUPABASE_URL is required.');
  process.exit(1);
}

// Prefer service role; fallback to anon client
const supabaseClient = createClient(
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  }
);

const hasServiceRole = !!SUPABASE_SERVICE_ROLE_KEY;

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, serviceRole: hasServiceRole });
});

// Create user endpoint
app.post('/api/admin/users', async (req, res) => {
  try {
    const { email, password, name, companyName, plan, role } = req.body || {};

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'email, password e name são obrigatórios' });
    }

    const allowedRoles = ['user', 'support', 'admin', 'super_admin'];
    const finalRole = allowedRoles.includes(role) ? role : 'user';

    const now = new Date().toISOString();

    let authUser = null;
    if (hasServiceRole) {
      // Admin create (no session created)
      const { data: created, error: createError } = await supabaseClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name, companyName: companyName || '', role: finalRole },
      });
      if (createError) {
        return res.status(createError.status || 500).json({ error: createError.message || 'Erro ao criar usuário' });
      }
      authUser = created?.user || null;
    } else {
      // Fallback: signUp using anon key (creates a session scoped to this client)
      const { data: signupData, error: signupError } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          data: { name, companyName: companyName || '', role: finalRole },
        },
      });
      if (signupError) {
        return res.status(signupError.status || 500).json({ error: signupError.message || 'Erro ao registrar usuário' });
      }
      authUser = signupData?.user || null;
    }

    if (!authUser) {
      return res.status(500).json({ error: 'Usuário criado no Auth está ausente' });
    }

    // Insert user profile in public.users
    const { error: profileError } = await supabaseClient
      .from('users')
      .insert({
        id: authUser.id,
        email,
        name,
        role: finalRole,
        language: 'pt',
        is_active: true,
        email_verified: !!hasServiceRole,
        last_login_at: null,
        created_at: now,
        updated_at: now,
      });

    if (profileError) {
      if (hasServiceRole) {
        // If profile creation fails and we have admin, attempt cleanup
        try {
          await supabaseClient.auth.admin.deleteUser(authUser.id);
        } catch {}
      }
      return res.status(500).json({ error: 'Erro ao criar perfil do usuário', details: profileError.message });
    }

    // Map response to Admin UI structure
    const responseUser = {
      id: authUser.id,
      email,
      companyName: companyName || '',
      plan: plan || 'starter',
      role: finalRole,
      status: 'active',
      productsCount: 0,
      qrCodesCount: 0,
      lastActivity: now,
      createdAt: now,
      totalRevenue: 0,
    };

    return res.status(201).json({ user: responseUser });
  } catch (err) {
    console.error('Erro inesperado ao criar usuário:', err);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.listen(PORT, () => {
  console.log(`[admin-api] Listening on http://localhost:${PORT} (serviceRole=${hasServiceRole})`);
});