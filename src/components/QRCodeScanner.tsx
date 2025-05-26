
import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Camera, X } from 'lucide-react';
import { Html5QrcodeScanner, Html5QrcodeScannerConfig, Html5QrcodeSupportedFormats } from 'html5-qrcode';

interface QRCodeScannerProps {
  onScan: (data: string) => void;
  onClose: () => void;
}

const QRCodeScanner: React.FC<QRCodeScannerProps> = ({ onScan, onClose }) => {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    const config: Html5QrcodeScannerConfig = {
      fps: 10,
      qrbox: { width: 250, height: 250 },
      formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
      showTorchButtonIfSupported: true,
      showZoomSliderIfSupported: true,
    };

    const onScanSuccess = (decodedText: string) => {
      console.log('QR Code scanned successfully:', decodedText);
      onScan(decodedText);
      cleanup();
    };

    const onScanFailure = (error: string) => {
      // Ignore scan failures as they happen frequently during scanning
      console.log('Scan error (normal):', error);
    };

    const cleanup = () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
        scannerRef.current = null;
      }
      setIsScanning(false);
    };

    const startScanner = () => {
      try {
        scannerRef.current = new Html5QrcodeScanner('qr-reader', config, false);
        scannerRef.current.render(onScanSuccess, onScanFailure);
        setIsScanning(true);
        setError(null);
      } catch (err) {
        console.error('Error starting QR scanner:', err);
        setError('Failed to start camera. Please check permissions.');
      }
    };

    startScanner();

    return cleanup;
  }, [onScan]);

  const handleManualInput = () => {
    const input = prompt('Enter QR code data manually:');
    if (input) {
      onScan(input);
    }
  };

  const simulateQRScan = () => {
    // Simulate scanning a hospital patient number QR code
    const sampleData = JSON.stringify({
      hospital_patient_number: 'PAT' + Math.random().toString().substr(2, 6),
      type: 'patient_id'
    });
    onScan(sampleData);
  };

  const simulateMedicationScan = () => {
    // Simulate scanning a medication QR code
    const sampleData = JSON.stringify({
      name: 'Aspirin',
      dosage: '100mg',
      frequency: 'Once daily',
      instructions: 'Take with food',
      type: 'medication'
    });
    onScan(sampleData);
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="relative bg-gray-100 rounded-lg overflow-hidden min-h-[300px]">
            <div id="qr-reader" className="w-full"></div>
            
            {error && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                <div className="text-center">
                  <Camera className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-red-500 text-sm">{error}</p>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Button onClick={simulateQRScan} variant="outline" className="w-full">
              Simulate Patient QR (Demo)
            </Button>
            <Button onClick={simulateMedicationScan} variant="outline" className="w-full">
              Simulate Medication QR (Demo)
            </Button>
            <Button onClick={handleManualInput} variant="outline" className="w-full">
              Enter Data Manually
            </Button>
            <Button onClick={onClose} variant="ghost" className="w-full">
              <X className="h-4 w-4 mr-2" />
              Close Scanner
            </Button>
          </div>

          <div className="text-xs text-gray-500 text-center">
            {isScanning ? 'Position QR code in the camera view' : 'Starting camera...'}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default QRCodeScanner;
