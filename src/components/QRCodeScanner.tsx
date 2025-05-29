
import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Button } from '@/components/ui/button';
import { X, Camera } from 'lucide-react';

interface QRCodeScannerProps {
  onScan: (result: string) => void;
  onClose: () => void;
}

const QRCodeScanner: React.FC<QRCodeScannerProps> = ({ onScan, onClose }) => {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "qr-scanner-container",
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0
      },
      false
    );

    scannerRef.current = scanner;

    const onScanSuccess = (decodedText: string) => {
      console.log('QR Code scanned:', decodedText);
      onScan(decodedText);
      scanner.clear();
      setIsScanning(false);
    };

    const onScanFailure = (error: string) => {
      // Handle scan failure silently - this fires continuously
      console.log('Scan attempt failed:', error);
    };

    scanner.render(onScanSuccess, onScanFailure);
    setIsScanning(true);

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
      }
    };
  }, [onScan]);

  const handleClose = () => {
    if (scannerRef.current) {
      scannerRef.current.clear().catch(console.error);
    }
    setIsScanning(false);
    onClose();
  };

  const simulateQRScan = () => {
    const demoData = JSON.stringify({
      type: 'patient_id',
      hospital_patient_number: 'P123456789'
    });
    onScan(demoData);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Scan QR Code</h3>
        <Button variant="outline" size="sm" onClick={handleClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      {error && (
        <div className="bg-red-50 border border-red-200 rounded p-3 text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div 
          id="qr-scanner-container" 
          className="w-full max-w-md mx-auto border rounded-lg overflow-hidden"
        />
        
        <div className="text-center">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={simulateQRScan}
            className="text-xs"
          >
            Simulate QR Scan (Demo)
          </Button>
        </div>
      </div>

      {isScanning && (
        <p className="text-sm text-gray-600 text-center">
          <Camera className="h-4 w-4 inline mr-1" />
          Point your camera at a QR code to scan
        </p>
      )}
    </div>
  );
};

export default QRCodeScanner;
