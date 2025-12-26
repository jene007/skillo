import React, { useRef, useState, useEffect, useCallback } from 'react';

interface CameraCaptureProps {
  onCapture: (imageData: string) => void;
  onClose: () => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);

  // Function to stop the camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
      });
      streamRef.current = null;
    }
    
    if (videoRef.current && videoRef.current.srcObject) {
      const mediaStream = videoRef.current.srcObject as MediaStream;
      mediaStream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    
    setIsCameraOn(false);
  }, []);

  // Function to start the camera
  const startCamera = useCallback(async () => {
    try {
      // Stop any existing camera first
      stopCamera();
      
      // Add a small delay to ensure camera is fully released
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const constraints = {
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      };
      
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (!videoRef.current) {
        mediaStream.getTracks().forEach(track => track.stop());
        return;
      }
      
      streamRef.current = mediaStream;
      videoRef.current.srcObject = mediaStream;
      setIsCameraOn(true);
      
      // Play the video to start the stream
      await videoRef.current.play();
      
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('Could not access camera. Please check permissions.');
      stopCamera();
    }
  }, [stopCamera]);

  // Start camera on mount
  useEffect(() => {
    startCamera();
    
    // Cleanup function to stop camera when component unmounts
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !isCameraOn) return;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = canvas.toDataURL('image/jpeg', 0.9);
      
      // Stop the camera after capturing
      stopCamera();
      
      // Pass the captured image data to the parent component
      onCapture(imageData);
      
      // Close the modal
      onClose();
    }
  }, [isCameraOn, onCapture, onClose, stopCamera]);

  const handleClose = useCallback(() => {
    stopCamera();
    onClose();
  }, [onClose, stopCamera]);

  const handleRetry = useCallback(async () => {
    setError(null);
    await startCamera();
  }, [startCamera]);

  if (error) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
          <h3 className="text-lg font-bold text-red-600 mb-2">Camera Error</h3>
          <p className="text-gray-700 mb-4">{error}</p>
          <div className="flex justify-end space-x-3">
            <button 
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100"
            >
              Cancel
            </button>
            <button 
              onClick={handleRetry}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex flex-col items-center justify-center p-4 z-50">
      <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-xl">
        <div className="relative bg-black">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="w-full h-auto max-h-[70vh] object-contain"
          />
          <div className="absolute top-0 left-0 right-0 flex justify-between p-4">
            <button 
              onClick={onClose}
              className="text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-70"
              aria-label="Close camera"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        
        <div className="p-4 flex justify-center">
          <button
            onClick={capturePhoto}
            className="w-16 h-16 rounded-full bg-white border-4 border-white shadow-lg flex items-center justify-center focus:outline-none"
            aria-label="Take photo"
          >
            <div className="w-12 h-12 rounded-full bg-red-500"></div>
          </button>
        </div>
      </div>
      
      <p className="mt-4 text-white text-sm text-center">
        Position the issue in the frame and tap the button to take a photo
      </p>
    </div>
  );
};

export default CameraCapture;
