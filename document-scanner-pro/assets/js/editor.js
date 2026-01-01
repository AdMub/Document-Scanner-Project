// --- EDITOR ---
function openEditor(text) {
    document.getElementById('previewContainer').style.display = 'none';
    document.getElementById('editorView').style.display = 'flex';
    const formattedText = text.split('\n\n').map(para => `<p>${para.replace(/\n/g, '<br>')}</p>`).join('');
    document.getElementById('editor').innerHTML = formattedText;
}

function exitEditor() {
    if(confirm('Discard unsaved changes?')) {
        document.getElementById('editorView').style.display = 'none';
        document.getElementById('dashboardHome').style.display = 'block';
    }
}

function formatDoc(cmd, value = null) { document.execCommand(cmd, false, value); }

// --- AI ASSISTANT ---
const aiModal = document.getElementById('aiModal');
function openAiModal() { aiModal.style.display = 'flex'; document.getElementById('aiProcessing').style.display = 'none'; }
function closeAiModal() { aiModal.style.display = 'none'; }

async function runAiAction(action) {
    const processing = document.getElementById('aiProcessing');
    const editor = document.getElementById('editor');
    const rawText = editor.innerText;

    if (rawText.trim().length < 5) return alert("Document is too short.");

    processing.style.display = 'block';
    
    try {
        // Call Supabase Edge Function
        const { data, error } = await supabase.functions.invoke('process-document', {
            body: { text: rawText, action: action }
        });
        if (error) throw error;
        
        if (action === 'summarize') {
            editor.innerHTML += `<br><hr><br><h3>Summary</h3><p>${data.result.replace(/\n/g, '<br>')}</p>`;
        } else {
            editor.innerHTML = data.result.split('\n\n').map(p => `<p>${p}</p>`).join('');
        }
        closeAiModal();
    } catch (err) {
        alert("AI Request Failed: " + err.message);
    } finally {
        processing.style.display = 'none';
    }
}

// --- SIGNATURE ---
const signatureModal = document.getElementById('signatureModal');
const canvas = document.getElementById('signatureCanvas');
const ctx = canvas.getContext('2d');
const sigPlaceholder = document.getElementById('sigPlaceholder');
let isDrawing = false;

function openSignatureModal() {
    signatureModal.style.display = 'flex';
    canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight;
    ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.strokeStyle = '#000';
    sigPlaceholder.style.display = 'block';
}
function closeSignatureModal() { signatureModal.style.display = 'none'; }
function clearSignature() { ctx.clearRect(0, 0, canvas.width, canvas.height); sigPlaceholder.style.display = 'block'; }
function startDrawing(e) { isDrawing = true; sigPlaceholder.style.display = 'none'; draw(e); }
function stopDrawing() { isDrawing = false; ctx.beginPath(); }
function draw(e) {
    if (!isDrawing) return; e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || e.touches[0].clientX) - rect.left;
    const y = (e.clientY || e.touches[0].clientY) - rect.top;
    ctx.lineTo(x, y); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y);
}
canvas.addEventListener('mousedown', startDrawing); canvas.addEventListener('mousemove', draw); canvas.addEventListener('mouseup', stopDrawing); 
canvas.addEventListener('touchstart', startDrawing, {passive: false}); canvas.addEventListener('touchmove', draw, {passive: false}); canvas.addEventListener('touchend', stopDrawing);

function applySignature() {
    const pixelBuffer = new Uint32Array(ctx.getImageData(0, 0, canvas.width, canvas.height).data.buffer);
    if (!pixelBuffer.some(color => color !== 0)) { alert("Please draw a signature first."); return; }
    const dataUrl = canvas.toDataURL('image/png');
    document.getElementById('editor').insertAdjacentHTML('beforeend', `<img src="${dataUrl}" class="signature-img">`);
    closeSignatureModal();
}