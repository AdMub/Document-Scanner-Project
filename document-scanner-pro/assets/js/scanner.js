/**
 * SCANNER.JS
 * High-Definition Document Scanning with Smart Thresholding
 */

let cvLoaded = false;

window.onOpenCvReady = function() {
    console.log('OpenCV.js is ready');
    cvLoaded = true;
};

class DocumentScanner {
    scan(imageSource) {
        if (!cvLoaded) throw new Error("OpenCV not ready");
        
        let src = cv.imread(imageSource);
        let dst = new cv.Mat();
        let ksize = new cv.Size(5, 5);

        // 1. SCALING STRATEGY
        // We process a small version for speed, but crop the large version for quality.
        let processingWidth = 800; // Small width for detection
        let scale = processingWidth / src.cols; // Calculate the ratio
        
        let smallImg = new cv.Mat();
        let dsize = new cv.Size(processingWidth, parseInt(src.rows * scale));
        cv.resize(src, smallImg, dsize, 0, 0, cv.INTER_AREA);

        // 2. PRE-PROCESSING (On Small Image)
        cv.cvtColor(smallImg, dst, cv.COLOR_RGBA2GRAY, 0);
        cv.GaussianBlur(dst, dst, ksize, 0, 0, cv.BORDER_DEFAULT);
        cv.Canny(dst, dst, 75, 200);

        // 3. CONTOUR DETECTION
        let contours = new cv.MatVector();
        let hierarchy = new cv.Mat();
        cv.findContours(dst, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);

        // 4. FIND PAPER
        let maxArea = 0;
        let bestContour = null;
        let approx = new cv.Mat();

        for (let i = 0; i < contours.size(); ++i) {
            let cnt = contours.get(i);
            let area = cv.contourArea(cnt);
            if (area < 5000) continue; 

            let peri = cv.arcLength(cnt, true);
            cv.approxPolyDP(cnt, approx, 0.02 * peri, true);

            if (approx.rows === 4 && area > maxArea) {
                maxArea = area;
                if(bestContour) bestContour.delete();
                bestContour = approx.clone();
            }
        }

        let resultCanvas = document.createElement('canvas');

        if (bestContour) {
            // 5. WARP PERSPECTIVE (On Original High-Res Image)
            
            // Convert found points back to High-Res scale
            let foundPoints = [];
            for (let i = 0; i < 4; i++) {
                foundPoints.push({
                    x: bestContour.data32S[i * 2] / scale,      // Un-scale X
                    y: bestContour.data32S[i * 2 + 1] / scale   // Un-scale Y
                });
            }

            let sortedPoints = this.sortCorners(foundPoints);

            // Source Coords
            let srcTri = cv.matFromArray(4, 1, cv.CV_32FC2, [
                sortedPoints[0].x, sortedPoints[0].y,
                sortedPoints[1].x, sortedPoints[1].y,
                sortedPoints[2].x, sortedPoints[2].y,
                sortedPoints[3].x, sortedPoints[3].y
            ]);

            // Calculate Output Size
            let widthA = Math.hypot(sortedPoints[2].x - sortedPoints[3].x, sortedPoints[2].y - sortedPoints[3].y);
            let widthB = Math.hypot(sortedPoints[1].x - sortedPoints[0].x, sortedPoints[1].y - sortedPoints[0].y);
            let maxWidth = Math.max(widthA, widthB);

            let heightA = Math.hypot(sortedPoints[1].x - sortedPoints[2].x, sortedPoints[1].y - sortedPoints[2].y);
            let heightB = Math.hypot(sortedPoints[0].x - sortedPoints[3].x, sortedPoints[0].y - sortedPoints[3].y);
            let maxHeight = Math.max(heightA, heightB);

            // Dest Coords
            let dstTri = cv.matFromArray(4, 1, cv.CV_32FC2, [0, 0, maxWidth, 0, maxWidth, maxHeight, 0, maxHeight]);
            
            // Warp
            let M = cv.getPerspectiveTransform(srcTri, dstTri);
            let finalImage = new cv.Mat();
            cv.warpPerspective(src, finalImage, M, new cv.Size(maxWidth, maxHeight));

            // 6. IMAGE ENHANCEMENT (Crucial for OCR)
            // Convert to grayscale
            cv.cvtColor(finalImage, finalImage, cv.COLOR_RGBA2GRAY, 0);
            // Adaptive Threshold: Makes text BLACK and paper WHITE.
            // This removes shadows and lighting issues.
            cv.adaptiveThreshold(finalImage, finalImage, 255, cv.ADAPTIVE_THRESH_GAUSSIAN_C, cv.THRESH_BINARY, 15, 10);

            cv.imshow(resultCanvas, finalImage);
            
            // Cleanup
            srcTri.delete(); dstTri.delete(); M.delete(); finalImage.delete(); bestContour.delete();
        } else {
            // Fallback: If no crop found, just threshold the original
            let gray = new cv.Mat();
            cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY, 0);
            cv.adaptiveThreshold(gray, gray, 255, cv.ADAPTIVE_THRESH_GAUSSIAN_C, cv.THRESH_BINARY, 15, 10);
            cv.imshow(resultCanvas, gray);
            gray.delete();
        }

        src.delete(); dst.delete(); smallImg.delete(); contours.delete(); hierarchy.delete(); approx.delete();
        return resultCanvas;
    }

    sortCorners(pts) {
        pts.sort((a,b) => a.y - b.y);
        let top = pts.slice(0, 2).sort((a,b) => a.x - b.x);
        let bottom = pts.slice(2, 4).sort((a,b) => a.x - b.x);
        return [top[0], top[1], bottom[1], bottom[0]];
    }
}

const scanner = new DocumentScanner();

async function processAndScan() {
    const scanBtn = document.getElementById('scanBtn');
    const statusDiv = document.getElementById('scanStatus');
    scanBtn.style.display = 'none'; statusDiv.style.display = 'block';

    if (!cvLoaded) await new Promise(r => setTimeout(r, 1000));
    
    try {
        statusDiv.innerHTML = '<i class="fa-solid fa-crop-simple"></i> Detecting & Enhancing...';
        await new Promise(r => setTimeout(r, 100));
        
        // 1. Run the High-Def Crop + Threshold
        const croppedCanvas = scanner.scan(imagePreview);
        
        // 2. Update Preview (Show the user the clean black/white image)
        const croppedDataUrl = croppedCanvas.toDataURL('image/jpeg', 0.9);
        imagePreview.src = croppedDataUrl;
        
        statusDiv.innerHTML = '<i class="fa-solid fa-eye"></i> Reading Text...';
        await new Promise(r => setTimeout(r, 500));

        // 3. OCR on the CLEAN image
        const worker = await Tesseract.createWorker('eng');
        const ret = await worker.recognize(croppedDataUrl);
        await worker.terminate();

        openEditor(ret.data.text);
    } catch (error) {
        console.error(error);
        statusDiv.innerHTML = 'Error scanning.';
        scanBtn.style.display = 'flex';
    }
}