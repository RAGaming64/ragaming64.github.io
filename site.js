// Supabase public client configuration. The publishable key is intended for browser use.
const SUPABASE_URL = "https://kxonriujjdxtpcujzosm.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_8ZLmwDfaru7P32R4HjaCGQ_lhwa0Vr1";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

document.getElementById('year').textContent = new Date().getFullYear();

const signupForm = document.getElementById('signup-form');
const loginForm = document.getElementById('login-form');
const accountStatus = document.getElementById('account-status');
const logoutButton = document.getElementById('logout-button');

function showStatus(message) {
  if (accountStatus) accountStatus.textContent = message;
}

signupForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const displayName = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const password = document.getElementById('signup-password').value;
  showStatus('Creating your account…');
  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } }
  });
  if (error) {
    showStatus(error.message);
    return;
  }
  showStatus(data.session
    ? 'Account created and signed in. Welcome to RA/BELA Community!'
    : 'Account created. Please check your email for the confirmation link before signing in.');
  signupForm.reset();
  await refreshAccount();
});

loginForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  showStatus('Signing in…');
  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    showStatus(error.message);
    return;
  }
  loginForm.reset();
  await refreshAccount();
});

logoutButton?.addEventListener('click', async () => {
  const { error } = await supabaseClient.auth.signOut();
  showStatus(error ? error.message : 'You have signed out.');
  await refreshAccount();
});
const profileForm = document.getElementById('member-profile-form');
const profileStatus = document.getElementById('profile-status');

profileForm?.addEventListener('submit', async (event) => {
  event.preventDefault();

  const { data: { user } } = await supabaseClient.auth.getUser();

  if (!user) {
    profileStatus.textContent = 'Please sign in first.';
    return;
  }

  profileStatus.textContent = 'Saving your profile...';

  const profile = {
    id: user.id,
    display_name: document.getElementById('profile-display-name').value.trim(),
    fortnite_gamertag: document.getElementById('profile-fortnite').value.trim(),
    apex_gamertag: document.getElementById('profile-apex').value.trim(),
    rocket_league_gamertag: document.getElementById('profile-rocket-league').value.trim()
  };

  const { error } = await supabaseClient
    .from('member_profiles')
    .upsert(profile, { onConflict: 'id' });

  profileStatus.textContent = error
    ? 'Error saving profile: ' + error.message
    : 'Profile saved successfully!';
});
async function loadProfile(userId) {
  const { data, error } = await supabaseClient
    .from('member_profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error || !data) return;

  document.getElementById('profile-display-name').value = data.display_name || '';
  document.getElementById('profile-fortnite').value = data.fortnite_gamertag || '';
  document.getElementById('profile-apex').value = data.apex_gamertag || '';
  document.getElementById('profile-rocket-league').value = data.rocket_league_gamertag || '';
         }
async function refreshAccount() {
  const { data: { user } } = await supabaseClient.auth.getUser();

 const accountCards = document.querySelector('#signup-form').closest('.cards'); 
  const memberPanel = document.getElementById('member-panel');

  if (user) {
    showStatus('Signed in as ' + (user.user_metadata?.display_name || user.email));
await loadProfile(user.id);
    if (accountCards) accountCards.style.display = 'none';
    if (memberPanel) memberPanel.hidden = false;
  } else {
    if (accountCards) accountCards.style.display = '';
    if (memberPanel) memberPanel.hidden = true;
  }
                                           }

supabaseClient.auth.onAuthStateChange((_event, _session) => {
  refreshAccount();
});
refreshAccount();
