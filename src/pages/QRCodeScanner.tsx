import { useEffect, useRef } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";

export function QRCodeScanner({ onScan }: { onScan: (result: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const codeReader = new BrowserMultiFormatReader();
    let active = true;

    let stopStream = () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
        videoRef.current.srcObject = null;
      }
    };

    BrowserMultiFormatReader.listVideoInputDevices()
      .then((videoInputDevices: MediaDeviceInfo[]) => {
        if (videoInputDevices.length > 0 && videoRef.current) {
          codeReader.decodeFromVideoDevice(
            videoInputDevices[0].deviceId,
            videoRef.current,
            (result, err) => {
              if (result && active) {
                onScan(result.getText());
                active = false;
                stopStream();
              }
              if (err && !(err && (err as any).name === "NotFoundException")) {
                console.error("QR Scan error:", err);
              }
            }
          );
        }
      })
      .catch((err: unknown) => {
        console.error("Camera error:", err);
      });

    return () => {
      active = false;
      stopStream();
    };
  }, [onScan]);

  return <video ref={videoRef} style={{ width: "100%" }} autoPlay playsInline />;
}