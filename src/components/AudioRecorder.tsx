import { Button } from "@mantine/core";
import { IconMicrophone, IconPlayerStopFilled } from "@tabler/icons-react";
import React, { useState, useRef, useCallback } from "react";
import type { SendMessage } from "react-use-websocket";

const AudioRecorder: React.FC<{
  sendMessage: SendMessage;
  disabled: boolean;
  setError: (id: string | null) => void;
}> = ({ sendMessage, disabled, setError }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/ogg";

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event: BlobEvent) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        await processRecording(mediaRecorder.mimeType);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setError(null);
      console.log("Recording started...");
    } catch (err) {
      setError("Could not access microphone. Check permissions.");
      setIsRecording(false);
    }
  }, []);

  const stopRecording = useCallback(() => {
    const mediaRecorder = mediaRecorderRef.current;
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
      setIsRecording(false);

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      mediaRecorderRef.current = null;
      console.log("Recording stopped.");
    }
  }, []);

  const processRecording = async (mimeType: string) => {
    const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
    setAudioUrl(URL.createObjectURL(audioBlob));
    const audioArrayBuffer = await audioBlob.arrayBuffer();
    await sendAudioBytes(audioArrayBuffer);
  };

  const sendAudioBytes = async (bytes: ArrayBuffer) => {
    try {
      console.log(`Sending ${bytes.byteLength} bytes...`);
      sendMessage(bytes);
    } catch (err) {
      setError("Failed to send audio data.");
    }
  };

  return (
    <>
      <Button
        variant="subtle"
        color="gray"
        size="sm"
        radius="xl"
        disabled={disabled}
        onClick={isRecording ? stopRecording : startRecording}
        title="Record voice message"
      >
        {isRecording ? (
          <IconPlayerStopFilled size={20} />
        ) : (
          <IconMicrophone size={20} />
        )}
      </Button>

      {audioUrl && <audio controls src={audioUrl} />}
    </>
  );
};

export default AudioRecorder;
