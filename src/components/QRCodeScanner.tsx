import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner, Html5QrcodeResult } from 'html5-qrcode';
import { Button } from '@/components/ui/button';
import { X, Camera, RotateCcw } from 'lucide-react';

interface QRCodeScannerProps {
  onScan: (result: string) => void;
  onClose: () => void;
}

const QRCodeScanner: React.FC<QRCodeScannerProps> = ({ onScan, onClose }) => {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string>('');
  const [isFlashlightOn, setIsFlashlightOn] = useState(false);

  useEffect(() => {
    startScanner();
    return () => {
      stopScanner();
    };
  }, []);

  const startScanner = () => {
    if (scannerRef.current) {
      stopScanner();
    }

    const config = {
      fps: 10,
      qrbox: { 
        width: Math.min(300, window.innerWidth - 40), 
        height: Math.min(300, window.innerWidth - 40) 
      },
      aspectRatio: 1.0,
      disableFlip: false,
      rememberLastUsedCamera: true,
      showTorchButtonIfSupported: true,
      showZoomSliderIfSupported: true,
    };

    const scanner = new Html5QrcodeScanner(
      "qr-scanner-container",
      config,
      false
    );

    scannerRef.current = scanner;

    const onScanSuccess = (decodedText: string, decodedResult: Html5QrcodeResult) => {
      console.log('QR Code scanned:', decodedText);
      setError('');
      onScan(decodedText);
      stopScanner();
    };

    const onScanFailure = (error: string) => {
      // Don't show continuous scan failure messages
      if (!error.includes('NotFoundException')) {
        console.warn('QR scan error:', error);
      }
    };

    try {
      scanner.render(onScanSuccess, onScanFailure);
      setIsScanning(true);
      setError('');
    } catch (err: any) {
      console.error('Failed to start scanner:', err);
      setError('Failed to start camera. Please check permissions and try again.');
    }
  };

  const stopScanner = () => {
    if (scannerRef.current) {
      try {
        scannerRef.current.clear();
      } catch (error) {
        console.error('Error stopping scanner:', error);
      }
      scannerRef.current = null;
    }
    setIsScanning(false);
  };

  const handleClose = () => {
    stopScanner();
    onClose();
  };

  const restartScanner = () => {
    setError('');
    startScanner();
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
        <h3 className="text-lg font-semibold">Scan QR Code</h3>
        <Button variant="outline" size="sm" onClick={handleClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      {error && (
        <div className="bg-red-50 border border-red-200 rounded p-3 text-red-700 text-sm">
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
          className="w-full aspect-square border rounded-lg overflow-hidden bg-black/5"
        />
        
        <div className="flex flex-col space-y-2">
          <div className="text-center">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={simulateQRScan}
              className="text-xs w-full"
            >
              Simulate QR Scan (Demo)
            </Button>
          </div>
          
          {isScanning && (
            <div className="text-center">
              <p className="text-sm text-gray-600 flex items-center justify-center">
                <Camera className="h-4 w-4 inline mr-2" />
                Point your camera at a QR code
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Make sure the QR code is well-lit and within the frame
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QRCodeScanner;