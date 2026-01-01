/**
 * AUTH.JS
 * Handles Supabase connection, User Login, and Signup.
 */

// 1. CONFIGURATION
const SUPABASE_URL = 'https://wgjfdelewrsjuxuvrezv.supabase.co';
const SUPABASE_KEY = 'sb_publishable_Hn3IaW9mdC6LGzIATIZFhw_YhZKWh6P';

// 2. INITIALIZE
let supabaseClient = null;
let currentUser = null;
let isLoginMode = true;

// DOM Elements
const authScreen = document.getElementById('authScreen');
const appWrapper = document.getElementById('appWrapper');
const userEmailDisplay = document.getElementById('userEmailDisplay');

// Initialize Library safely
if (typeof window.supabase !== 'undefined') {
    try {
        supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
        console.log("Supabase initialized.");
    } catch (e) {
        console.error("Supabase init failed:", e);
    }
} else {
    alert("System Error: Cloud library failed to load. Please refresh the page.");
}

// 3. FUNCTIONS

// Called by window.onload in app.js
async function checkSession() {
    if (!supabaseClient) return;

    try {
        const { data: { session } } = await supabaseClient.auth.getSession();
        if (session) {
            handleLoginSuccess(session.user);
        } else {
            // Show Login Screen
            if(authScreen) authScreen.style.display = 'flex';
            if(appWrapper) appWrapper.style.display = 'none';
        }
    } catch (err) {
        console.error("Session error:", err);
    }
}

function handleLoginSuccess(user) {
    console.log("Logged in as:", user.email);
    currentUser = user;
    if(userEmailDisplay) userEmailDisplay.innerText = user.email;
    
    if(authScreen) authScreen.style.display = 'none';
    if(appWrapper) appWrapper.style.display = 'flex';
    
    // Load documents (Function exists in app.js)
    if (typeof fetchDocuments === 'function') {
        fetchDocuments();
    }
}

function toggleAuthMode() {
    isLoginMode = !isLoginMode;
    // Update UI text
    const title = document.querySelector('.auth-title');
    const btn = document.getElementById('authBtnText');
    const toggleText = document.getElementById('authToggleText');
    const highlight = document.querySelector('.highlight');

    if(title) title.innerText = isLoginMode ? 'Scanner Pro' : 'Create Account';
    if(btn) btn.innerText = isLoginMode ? 'Log In' : 'Sign Up';
    if(toggleText) toggleText.innerText = isLoginMode ? 'New here? ' : 'Have an account? ';
    if(highlight) highlight.innerText = isLoginMode ? 'Create Account' : 'Log In';
}

async function handleAuth() {
    if (!supabaseClient) return alert("Database not connected.");

    const email = document.getElementById('authEmail').value;
    const pass = document.getElementById('authPass').value;
    const btnText = document.getElementById('authBtnText');

    if(!email || !pass) return alert("Please enter email and password.");

    if(btnText) btnText.innerText = "Processing...";

    try {
        let result;
        if (isLoginMode) {
            result = await supabaseClient.auth.signInWithPassword({ email, password: pass });
        } else {
            result = await supabaseClient.auth.signUp({ email, password: pass });
        }

        if (result.error) throw result.error;

        if (isLoginMode) {
            handleLoginSuccess(result.data.user);
        } else {
            alert("Account created! Please check your email inbox to confirm.");
        }
    } catch (error) {
        alert("Error: " + error.message);
    } finally {
        if(btnText) btnText.innerText = isLoginMode ? 'Log In' : 'Sign Up';
    }
}

async function logout() {
    if(supabaseClient) await supabaseClient.auth.signOut();
    location.reload();
}