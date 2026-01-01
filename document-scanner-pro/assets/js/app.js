/**
 * APP.JS
 * Main entry point. Handles navigation, history, and file inputs.
 */

let documents = []; 

// Entry Point
window.onload = function() {
    // Safety check if auth.js loaded
    if (typeof checkSession === 'function') {
        checkSession(); 
    } else {
        console.error("Auth module not loaded.");
    }
};

// --- DATA FETCHING ---
async function fetchDocuments() {
    // Check if supabaseClient is ready (from auth.js)
    if (typeof supabaseClient === 'undefined' || !supabaseClient) return;

    const { data, error } = await supabaseClient
        .from('documents')
        .select('*')
        .order('created_at', { ascending: false });

    if (!error) {
        documents = data;
        renderHistory();
    }
}

// --- NAVIGATION ---
function switchTab(tabId, navElement) {
    document.querySelectorAll('.main-container').forEach(sec => sec.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    if (navElement) navElement.classList.add('active');
}

// --- CHOICE MODAL ---
const choiceModal = document.getElementById('choiceModal');
function showChoiceModal() { choiceModal.style.display = 'flex'; }
function closeChoiceModal() { choiceModal.style.display = 'none'; }

// --- FILE UPLOAD ---
const fileInput = document.getElementById('fileInput');
function triggerFileUpload() { closeChoiceModal(); fileInput.click(); }
function handleFileSelect(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => { showPreview(e.target.result); };
        reader.readAsDataURL(input.files[0]);
    }
}

// --- PREVIEW UI ---
const previewContainer = document.getElementById('previewContainer');
const imagePreview = document.getElementById('imagePreview');
const dashboardHome = document.getElementById('dashboardHome');

function showPreview(src) {
    imagePreview.src = src;
    dashboardHome.style.display = 'none';
    previewContainer.style.display = 'block';
    document.getElementById('scanBtn').style.display = 'flex';
    document.getElementById('scanStatus').style.display = 'none';
}

function cancelPreview() {
    previewContainer.style.display = 'none';
    dashboardHome.style.display = 'block';
    fileInput.value = '';
}

// --- HISTORY RENDER ---
function renderHistory() {
    const list = document.getElementById('historyList');
    const dashboardList = document.getElementById('recentScansContainer');
    
    if (documents.length === 0) {
        const empty = `<div class="empty-state"><div class="empty-icon"><i class="fa-regular fa-folder-open"></i></div><div class="empty-text">No documents saved</div></div>`;
        if(list) list.innerHTML = empty;
        if(dashboardList) dashboardList.innerHTML = empty;
        return;
    }

    let html = '';
    documents.forEach(doc => {
        const date = new Date(doc.created_at).toLocaleDateString();
        html += `<div class="history-item" onclick="loadDoc(${doc.id})"><div style="display:flex; align-items:center; gap:15px;"><div class="qc-icon qc-blue" style="width:40px; height:40px;"><i class="fa-regular fa-file-lines"></i></div><div><div style="font-weight:600; color:var(--text-main); font-size:0.95rem;">${doc.title}</div><div style="font-size:0.75rem; color:var(--text-secondary);">${date}</div></div></div><i class="fa-solid fa-chevron-right" style="color:#D1D5DB;"></i></div>`;
    });
    if(list) list.innerHTML = html;
    
    let recentHtml = '';
    documents.slice(0, 2).forEach(doc => {
        const date = new Date(doc.created_at).toLocaleDateString();
        recentHtml += `<div class="history-item" onclick="loadDoc(${doc.id})"><div style="display:flex; align-items:center; gap:15px;"><div class="qc-icon qc-blue" style="width:40px; height:40px;"><i class="fa-regular fa-file-lines"></i></div><div><div style="font-weight:600; color:var(--text-main); font-size:0.95rem;">${doc.title}</div><div style="font-size:0.75rem; color:var(--text-secondary);">${date}</div></div></div><i class="fa-solid fa-chevron-right" style="color:#D1D5DB;"></i></div>`;
    });
    if(dashboardList) dashboardList.innerHTML = recentHtml;
}

function loadDoc(id) {
    const doc = documents.find(d => d.id == id);
    if(doc) {
        switchTab('dashboard', document.querySelector('.nav-item'));
        dashboardHome.style.display = 'none';
        document.getElementById('editorView').style.display = 'flex';
        document.getElementById('editor').innerHTML = doc.content;
        document.getElementById('docTitleInput').value = doc.title;
    }
}