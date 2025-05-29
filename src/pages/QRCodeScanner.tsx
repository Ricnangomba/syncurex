import { useEffect, useRef } from "react";
import { BrowserMultiFormatReader, NotFoundException } from "@zxing/browser";

export function QRCodeScanner({ onScan }: { onScan: (result: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const codeReaderRef = useRef<BrowserMultiFormatReader>();

  useEffect(() => {
    let active = true;
    codeReaderRef.current = new BrowserMultiFormatReader();

    let stopStream = () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
        videoRef.current.srcObject = null;
      }
    };

    codeReaderRef.current
      .listVideoInputDevices()
      .then((devices) => {
        if (devices.length === 0) {
          console.error("No camera devices found.");
          return;
        }
        codeReaderRef.current?.decodeFromVideoDevice(
          devices[0].deviceId,
          videoRef.current!,
          (result, err) => {
            if (result && active) {
              onScan(result.getText());
              active = false;
              codeReaderRef.current?.reset();
              stopStream();
            }
            if (err && !(err instanceof NotFoundException)) {
              console.error("QR Scan error:", err);
            }
          }
        );
      })
      .catch((err) => {
        console.error("Camera error:", err);
      });

    return () => {
      active = false;
      codeReaderRef.current?.reset();
      stopStream();
    };
  }, [onScan]);

  return (
    <video
      ref={videoRef}
      style={{ width: "100%", maxWidth: 400, border: "1px solid #ccc" }}
      autoPlay
      playsInline
      muted
    />
  );
}