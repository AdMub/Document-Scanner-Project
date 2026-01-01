// --- TEMPLATES ---
const templateModal = document.getElementById('templateModal');
function openTemplateModal() { templateModal.style.display = 'flex'; }
function closeTemplateModal() { templateModal.style.display = 'none'; }

function insertTemplate(type) {
    const editor = document.getElementById('editor');
    const date = new Date().toLocaleDateString();
    let html = '';
    if (type === 'invoice') {
        html = `<div class="invoice-box"><table><tr class="top"><td colspan="2"><table><tr><td class="title">ScannerPro</td><td>Invoice #: 123<br>Date: ${date}</td></tr></table></td></tr><tr class="heading"><td>Item</td><td>Price</td></tr><tr class="item"><td>Service A</td><td>$100.00</td></tr><tr class="total"><td></td><td>Total: $100.00</td></tr></table></div>`;
    } else if (type === 'letterhead') {
        html = `<div class="template-wrapper"><div class="letterhead-header"><div class="letterhead-logo">Company</div><div>Details</div></div><p>Date: ${date}</p><p>Dear Client,</p><br><br><p>Sincerely,</p></div>`;
    } else if (type === 'agreement') {
        html = `<div class="template-wrapper"><div class="agreement-title">Agreement</div><p>Date: ${date}</p><div class="agreement-signatures"><div class="sig-block">Signed</div><div class="sig-block">Signed</div></div></div>`;
    }
    if(confirm("Overwrite current text?")) { editor.innerHTML = html; closeTemplateModal(); }
}

// --- SAVE & EXPORT ---
const saveModal = document.getElementById('saveModal');
function openSaveModal() { 
    document.getElementById('docTitleInput').value = `Scan ${new Date().toLocaleDateString().replace(/\//g, '-')}`; 
    saveModal.style.display = 'flex'; 
}
function closeSaveModal() { saveModal.style.display = 'none'; }

async function confirmSave() {
    const title = document.getElementById('docTitleInput').value || "Untitled";
    const content = document.getElementById('editor').innerHTML;
    
    // Save to Supabase
    const { data, error } = await supabase.from('documents').insert([{ user_id: currentUser.id, title: title, content: content }]).select();
    
    if (error) {
        alert("Error saving: " + error.message);
    } else {
        if(data && data[0]) { documents.unshift(data[0]); renderHistory(); }
        closeSaveModal();
        // Manually trigger exit to home
        document.getElementById('editorView').style.display = 'none';
        document.getElementById('dashboardHome').style.display = 'block';
        switchTab('history', document.querySelectorAll('.nav-item')[1]);
    }
}

function exportDoc(type) {
    const content = document.getElementById('editor').innerHTML;
    const title = document.getElementById('docTitleInput').value || 'document';
    if (type === 'pdf') {
        html2pdf().set({ margin: 10, filename: title + '.pdf', image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2 }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } }).from(document.getElementById('editor')).save();
    } else if (type === 'word') {
        const blob = new Blob(['\ufeff', `<html><body>${content}</body></html>`], { type: 'application/msword' });
        const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = title + '.doc'; document.body.appendChild(link); link.click();
    } else if (type === 'txt') {
        const blob = new Blob([document.getElementById('editor').innerText], { type: 'text/plain' });
        const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = title + '.txt'; document.body.appendChild(link); link.click();
    }
}