const cameraOverlay = document.getElementById('cameraOverlay');
const cameraFeed = document.getElementById('cameraFeed');
const cameraCanvas = document.getElementById('cameraCanvas');
let mediaStream = null;

async function openCamera() {
    closeChoiceModal(); // Function in app.js
    try {
        const constraints = { video: { facingMode: "environment" } };
        mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        cameraFeed.srcObject = mediaStream;
        cameraOverlay.style.display = 'flex';
    } catch (err) { alert("Could not access camera."); console.error(err); }
}

function closeCamera() {
    if (mediaStream) mediaStream.getTracks().forEach(track => track.stop());
    cameraOverlay.style.display = 'none';
}

function capturePhoto() {
    cameraCanvas.width = cameraFeed.videoWidth;
    cameraCanvas.height = cameraFeed.videoHeight;
    const context = cameraCanvas.getContext('2d');
    context.drawImage(cameraFeed, 0, 0, cameraCanvas.width, cameraCanvas.height);
    showPreview(cameraCanvas.toDataURL('image/png')); // Function in app.js
    closeCamera();
}