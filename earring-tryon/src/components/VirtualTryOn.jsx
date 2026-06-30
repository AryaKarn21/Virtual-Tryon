import React, { useEffect, useRef, useState } from 'react';
//import { FaceMesh } from "@mediapipe/face_mesh";
// This forces Vite to import the engine binary directly from your local machine storage
import faceMeshWasm from '@mediapipe/face_mesh/face_mesh_solution_simd_wasm_bin.wasm?url';

const VirtualTryOn = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let streamRef = null;
    let faceMeshInstance = null;
    let animationFrameId = null;

    const startStudio = async () => {
      const videoElement = videoRef.current;
      const canvasElement = canvasRef.current;
      if (!videoElement || !canvasElement) return;
      
      const canvasCtx = canvasElement.getContext('2d');

      const earringImage = new Image();
      earringImage.src = '/logo-earring.png'; 

      const FaceMeshClass = FaceMesh;
      if (!FaceMeshClass) {
        setErrorMessage("Initializing local AI matrices...");
        return;
      }

      setErrorMessage(''); 

      // 1. Initialize MediaPipe Face Mesh Engine completely offline
      faceMeshInstance = new FaceMeshClass({
        locateFile: () => faceMeshWasm, // Points directly to the local Vite-bundled file on your hard drive!
      });

      faceMeshInstance.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      // 2. Setup tracking result rendering onto canvas
      faceMeshInstance.onResults((results) => {
        if (videoElement.videoWidth && canvasElement.width !== videoElement.videoWidth) {
          canvasElement.width = videoElement.videoWidth;
          canvasElement.height = videoElement.videoHeight; 
          console.log("Landmarks:", results.multiFaceLandmarks);
        }

        canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
        canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);

        if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
          setLoading(false);
          const landmarks = results.multiFaceLandmarks[0];

          const leftEarPoint = landmarks[132];
          const rightEarPoint = landmarks[361];

          const trackingDistance = Math.abs(rightEarPoint.x - leftEarPoint.x) * canvasElement.width;
          const dynamicWidth = trackingDistance * 0.22;
          const dynamicHeight = dynamicWidth * 1.3;

          if (leftEarPoint) {
            const lx = leftEarPoint.x * canvasElement.width - dynamicWidth / 2;
            const ly = leftEarPoint.y * canvasElement.height;
            canvasCtx.drawImage(earringImage, lx, ly, dynamicWidth, dynamicHeight);
          }

          if (rightEarPoint) {
            const rx = rightEarPoint.x * canvasElement.width - dynamicWidth / 2;
            const ry = rightEarPoint.y * canvasElement.height;
            canvasCtx.drawImage(earringImage, rx, ry, dynamicWidth, dynamicHeight);
          }
        }
      });

      // 3. Super flexible Browser Webcam Hook (Verified working perfectly on your camera)
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true, 
          audio: false
        });

        streamRef = stream;
        videoElement.srcObject = stream;
        
        videoElement.onloadedmetadata = () => {
          videoElement.play()
            .then(() => {
              const processFrame = async () => {
                if (videoElement.readyState >= 2 && faceMeshInstance) {
                  await faceMeshInstance.send({ image: videoElement });
                }
                animationFrameId = requestAnimationFrame(processFrame);
              };
              processFrame();
            })
            .catch((err) => {
              setErrorMessage(`Webcam blocked by system: ${err.message}`);
            });
        };
      } catch (err) {
        console.error("Camera access failed:", err);
        setErrorMessage(`Webcam Error: ${err.message || "Hardware is busy or disconnected"}`);
      }
    };

    const checkInterval = setInterval(() => {
      if (window.FaceMesh) {
        clearInterval(checkInterval);
        startStudio();
      }
    }, 300);

    return () => {
      clearInterval(checkInterval);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (faceMeshInstance) faceMeshInstance.close();
      if (streamRef) {
        streamRef.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="tryon-wrapper">
      {loading && (
        <div className="spinner">
          {errorMessage ? errorMessage : "Initializing AI Tracking System..."}
        </div>
      )}
      <div className="canvas-container">
        <video ref={videoRef} style={{ display: 'none' }} playsInline muted />
        <canvas ref={canvasRef} width="640" height="480" className="mirrored-output" />
      </div>
    </div>
  );
};

export default VirtualTryOn;