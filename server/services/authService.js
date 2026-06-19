const { createClient } = require('@supabase/supabase-js');

class AuthService {
  constructor() {
    // Service role client for admin operations
    this.supabaseAdmin = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY
    );
    
    // Anon client for user operations
    this.supabaseAnon = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY
    );
  }

  async signup(email, password, name, phone) {
    try {
      // Create user with Supabase Auth
      const { data: authData, error: authError } = await this.supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true, // Auto-confirm for MVP
      });

      if (authError) {
        throw new Error(authError.message);
      }

      const userId = authData.user.id;

      // Create user profile
      const { data: profile, error: profileError } = await this.supabaseAdmin
        .from('profiles')
        .insert([
          {
            id: userId,
            email,
            name,
            phone,
          },
        ])
        .select()
        .single();

      if (profileError) {
        throw new Error(profileError.message);
      }

      // Generate a session link for the new user to get a valid JWT
      const { data: sessionData, error: sessionError } = await this.supabaseAnon.auth.signInWithPassword({
        email,
        password,
      });

      if (sessionError) {
        throw new Error(sessionError.message);
      }

      return {
        user: {
          id: userId,
          email,
          name,
          phone,
        },
        profile,
        session: {
          access_token: sessionData.session.access_token,
          refresh_token: sessionData.session.refresh_token,
        },
      };
    } catch (error) {
      throw error;
    }
  }

  async login(email, password) {
    try {
      const { data, error } = await this.supabaseAnon.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw new Error('Invalid email or password');
      }

      const { data: profile } = await this.supabaseAnon
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      return {
        user: {
          id: data.user.id,
          email: data.user.email,
          name: profile?.name,
          phone: profile?.phone,
        },
        profile,
        session: {
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        },
      };
    } catch (error) {
      throw error;
    }
  }

  async getUserProfile(userId) {
    try {
      const { data, error } = await this.supabaseAdmin
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        throw new Error('User not found');
      }

      return data;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new AuthService();
