const { createClient } = require('@supabase/supabase-js');

// Your Supabase credentials
const supabaseUrl = 'https://qhnuogisegmktukvuwje.supabase.co';
const supabaseAnonKey = 'sb_publishable_QpauQCrQwbcsEckHYlph5A_74EsMPqA';

// Initialize Supabase client
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function createTestUser() {
  try {
    console.log('Creating test user...');
    
    // Sign up a test user
    const { data, error } = await supabase.auth.signUp({
      email: 'demo@messagingapp.test',
      password: 'DemoPassword123!'
    });

    if (error) {
      console.error('Sign up error:', error.message);
      return;
    }

    console.log('✅ User created:', data.user?.email);
    console.log('User ID:', data.user?.id);
    
    // Now create the user profile
    const { error: profileError } = await supabase
      .from('users')
      .upsert({
        id: data.user.id,
        email: data.user.email,
        username: data.user.email.split('@')[0],
        avatar_color: '#0066cc',
        status: 'online'
      });

    if (profileError) {
      console.error('Profile creation error:', profileError.message);
      return;
    }

    console.log('✅ User profile created');
    console.log('\nYou can now sign in with:');
    console.log('Email: demo@messagingapp.test');
    console.log('Password: DemoPassword123!');

  } catch (error) {
    console.error('Error:', error);
  }
}

createTestUser();
