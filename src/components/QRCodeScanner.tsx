import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeScannerState, Html5QrcodeResult, CameraDevice, Html5QrcodeScanType } from 'html5-qrcode';
import { Button } from '@/components/ui/button';
import { X, Camera, RotateCcw } from 'lucide-react';

interface QRCodeScannerProps {
  onScan: (result: string) => void;
  onClose: () => void;
}

const QRCodeScanner: React.FC<QRCodeScannerProps> = ({ onScan, onClose }) => {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string>('');
  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<string>('');

  useEffect(() => {
    initializeCamera();
    return () => {
      stopScanner();
    };
  }, []);

  const initializeCamera = async () => {
    try {
      // Request camera permissions first
      await navigator.mediaDevices.getUserMedia({ video: true });
      
      // Get available cameras
      const devices = await Html5Qrcode.getCameras();
      setCameras(devices);
      
      if (devices.length > 0) {
        // Prefer back camera for mobile devices
        const backCamera = devices.find(device => 
          device.label.toLowerCase().includes('back') || 
          device.label.toLowerCase().includes('rear') ||
          device.label.toLowerCase().includes('environment')
        ) || devices[0];
        
        setSelectedCamera(backCamera.id);
        await startScanning(backCamera.id);
      } else {
        setError('No cameras found on this device.');
      }
    } catch (err: any) {
      console.error('Camera initialization failed:', err);
      if (err.name === 'NotAllowedError') {
        setError('Camera permission denied. Please allow camera access and refresh the page.');
      } else if (err.name === 'NotFoundError') {
        setError('No camera found on this device.');
      } else {
        setError('Unable to access camera. Please check permissions and try again.');
      }
    }
  };

  const startScanning = async (cameraId: string) => {
    try {
      if (scannerRef.current) {
        await stopScanner();
      }

      // Wait a bit before initializing new scanner
      await new Promise(resolve => setTimeout(resolve, 100));

      const scanner = new Html5Qrcode("qr-scanner-container");
      scannerRef.current = scanner;

      const config = {
        fps: 5, // Reduced fps for stability
        qrbox: { 
          width: Math.min(250, window.innerWidth - 80), 
          height: Math.min(250, window.innerWidth - 80) 
        },
        aspectRatio: 1.0,
        disableFlip: false,
        supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
      };

      await scanner.start(
        cameraId,
        config,
        (decodedText: string, decodedResult: Html5QrcodeResult) => {
          console.log('QR Code scanned:', decodedText);
          setError('');
          onScan(decodedText);
          stopScanner();
        },
        (errorMessage: string) => {
          // Ignore frequent scanning errors
          if (!errorMessage.includes('NotFoundException') && 
              !errorMessage.includes('No QR code found') &&
              !errorMessage.includes('QR code parse error') &&
              !errorMessage.includes('NotReadableError')) {
            console.warn('QR scan error:', errorMessage);
          }
        }
      );

      setIsScanning(true);
      setError('');
    } catch (err: any) {
      console.error('Failed to start scanner:', err);
      setError('Camera initialization failed. Please check permissions and try again.');
      setIsScanning(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        const state = scannerRef.current.getState();
        if (state === Html5QrcodeScannerState.SCANNING) {
          await scannerRef.current.stop();
        }
      } catch (error) {
        console.error('Error stopping scanner:', error);
      } finally {
        try {
          scannerRef.current.clear();
        } catch (clearError) {
          console.error('Error clearing scanner:', clearError);
        }
        scannerRef.current = null;
      }
    }
    setIsScanning(false);
  };

  const handleClose = async () => {
    await stopScanner();
    onClose();
  };

  const restartScanner = async () => {
    setError('');
    if (selectedCamera) {
      await startScanning(selectedCamera);
    } else {
      await initializeCamera();
    }
  };

  const switchCamera = async () => {
    if (cameras.length > 1) {
      const currentIndex = cameras.findIndex(cam => cam.id === selectedCamera);
      const nextIndex = (currentIndex + 1) % cameras.length;
      const nextCamera = cameras[nextIndex];
      
      setSelectedCamera(nextCamera.id);
      await startScanning(nextCamera.id);
    }
  };

  const simulateQRScan = () => {
    const demoData = JSON.stringify({
      type: 'patient_id',
      hospital_patient_number: 'P123456789'
    });
    onScan(demoData);
  };

  return (
    <div className="space-y-4 w-full max-w-md mx-auto">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-foreground">Scan QR Code</h3>
        <Button variant="outline" size="sm" onClick={handleClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 text-destructive text-sm">
          <p>{error}</p>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={restartScanner}
            className="mt-2 text-xs"
          >
            <RotateCcw className="h-3 w-3 mr-1" />
            Try Again
          </Button>
        </div>
      )}

      <div className="space-y-4">
        <div 
          id="qr-scanner-container" 
          className="w-full aspect-square border-2 border-dashed border-muted-foreground/30 rounded-lg overflow-hidden bg-muted/20 relative"
        >
          {!isScanning && !error && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <Camera className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Initializing camera...</p>
              </div>
            </div>
          )}
        </div>
        
        <div className="flex flex-col space-y-2">
          {cameras.length > 1 && isScanning && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={switchCamera}
              className="w-full"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Switch Camera ({cameras.length} available)
            </Button>
          )}
          
          {isScanning && (
            <div className="text-center">
              <p className="text-sm text-muted-foreground flex items-center justify-center">
                <Camera className="h-4 w-4 inline mr-2" />
                Point your camera at a QR code
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Make sure the QR code is well-lit and within the scanning frame
              </p>
            </div>
          )}

          <div className="text-center pt-2 border-t border-border/50">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={simulateQRScan}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Demo Mode (Test Data)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRCodeScanner;