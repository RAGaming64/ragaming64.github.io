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

async function refreshAccount() {
  const { data: { user } } = await supabaseClient.auth.getUser();

 const accountCards = document.querySelector('#signup-form').closest('.cards'); 
  const memberPanel = document.getElementById('member-panel');

  if (user) {
    showStatus('Signed in as ' + (user.user_metadata?.display_name || user.email));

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
