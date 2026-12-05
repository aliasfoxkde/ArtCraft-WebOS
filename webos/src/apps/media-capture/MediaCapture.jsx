import React, { useEffect, useMemo, useRef, useState } from 'react';
import { filePut } from '../../os/db.js';
import './media-capture.css';

const saveBlob = async (blob, extension) => {
  const path = `/Home/${extension === 'jpg' ? 'Photos' : 'Recordings'}/${new Date().toISOString().replaceAll(':', '-')}.${extension}`;
  await filePut(path, blob, blob.type);
  return path;
};

export default function MediaCapture({ mode = 'camera' }) {
  const camera = mode === 'camera';
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const mountedRef = useRef(false);
  const startingRef = useRef(false);
  const chunksRef = useRef([]);
  const [streaming, setStreaming] = useState(false);
  const [starting, setStarting] = useState(false);
  const [recording, setRecording] = useState(false);
  const [status, setStatus] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [transcript, setTranscript] = useState('');
  const captionUrl = useMemo(() => {
    if (!transcript.trim()) return undefined;
    const vtt = `WEBVTT\n\n00:00:00.000 --> 99:59:59.999\n${transcript.trim().replace(/\n/g, ' ')}\n`;
    return `data:text/vtt;charset=utf-8,${encodeURIComponent(vtt)}`;
  }, [transcript]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  const start = async () => {
    if (startingRef.current || streaming) return;
    setStatus('');
    if (!navigator.mediaDevices?.getUserMedia) { setStatus('Camera and microphone access is unavailable in this browser.'); return; }
    startingRef.current = true;
    setStarting(true);
    setStatus('Waiting for browser permission…');
    try {
      const stream = await navigator.mediaDevices.getUserMedia(camera ? { video: { facingMode: 'user' }, audio: false } : { audio: true });
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      if (camera && videoRef.current) videoRef.current.srcObject = stream;
      setStreaming(true);
      setStatus('');
    } catch (error) {
      if (mountedRef.current) setStatus(error?.name === 'NotAllowedError' ? 'Permission was denied. Allow access in your browser settings and try again.' : `Could not start capture: ${error?.message || 'device unavailable'}`);
    } finally {
      startingRef.current = false;
      if (mountedRef.current) setStarting(false);
    }
  };

  const stop = () => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setRecording(false);
    setStreaming(false);
  };

  const capturePhoto = async () => {
    const video = videoRef.current;
    if (!video?.videoWidth) { setStatus('The camera is still starting. Try again in a moment.'); return; }
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
    if (!blob) { setStatus('The photo could not be created.'); return; }
    try { setStatus(`Saved to ${await saveBlob(blob, 'jpg')}`); } catch (error) { setStatus(`Save failed: ${error.message}`); }
  };

  const beginRecording = () => {
    try {
      const recorder = new MediaRecorder(streamRef.current);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const extension = blob.type.includes('ogg') ? 'ogg' : blob.type.includes('mp4') ? 'm4a' : 'webm';
        if (mountedRef.current) {
          const url = URL.createObjectURL(blob);
          setPreviewUrl((old) => { if (old) URL.revokeObjectURL(old); return url; });
        }
        try {
          const path = await saveBlob(blob, extension);
          if (transcript.trim()) await filePut(path.replace(/\.[^.]+$/, '.txt'), new Blob([transcript], { type: 'text/plain' }), 'text/plain');
          if (mountedRef.current) setStatus(`Saved to ${path}`);
        } catch (error) { if (mountedRef.current) setStatus(`Save failed: ${error.message}`); }
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch (error) { setStatus(`Recording is unavailable: ${error?.message || 'unsupported format'}`); }
  };

  return <section className="media-capture" aria-label={camera ? 'Camera' : 'Voice Recorder'}>
    {camera ? <><p>Camera access is used for a live preview and photos you choose to capture. Nothing is uploaded.</p><video ref={videoRef} className="mc-camera" autoPlay muted playsInline aria-label="Camera preview" /></> : <><p>Microphone access is used only while you record. Recordings are saved to this browser&apos;s WebOS disk and are not uploaded.</p><label className="mc-transcript">Optional transcript<textarea value={transcript} onChange={(event) => setTranscript(event.target.value)} rows={3} /></label></>}
    <div className="mc-controls">
      {!streaming && <button type="button" className="f-btn primary" disabled={starting} onClick={start}>{starting ? 'Waiting for permission…' : `Enable ${camera ? 'camera' : 'microphone'}`}</button>}
      {streaming && camera && <button type="button" className="f-btn primary" onClick={capturePhoto}>Take photo</button>}
      {streaming && !camera && !recording && <button type="button" className="f-btn primary" onClick={beginRecording}>Start recording</button>}
      {recording && <button type="button" className="f-btn" onClick={() => { recorderRef.current?.stop(); setRecording(false); }}>Stop recording</button>}
      {streaming && <button type="button" className="f-btn" onClick={stop}>Turn off</button>}
    </div>
    {previewUrl && <><audio controls src={previewUrl} aria-label="Recorded audio preview"><track kind="captions" srcLang="en" label="Transcript" src={captionUrl || undefined} default /></audio><p>The transcript is saved beside the recording when you add one above.</p></>}
    <p className="mc-status" role="status">{status}</p>
  </section>;
}
