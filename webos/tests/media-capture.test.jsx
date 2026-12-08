import React, { Suspense } from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react';
import { filePut } from '../src/os/db.js';
import MediaCapture from '../src/apps/media-capture/MediaCapture.jsx';
import { APP_COMPONENTS } from '../src/apps/components.js';

vi.mock('../src/os/db.js', () => ({ filePut: vi.fn(async () => {}) }));

let tracks;
let getUserMedia;
let recorders;
let recorderThrows;
let photoBlob;
let photoNull;
let mediaDevicesBefore;
let srcObjectBefore;

class FakeMediaRecorder {
  constructor(stream) {
    if (recorderThrows) throw new Error(recorderThrows === true ? 'format denied' : '');
    this.stream = stream;
    this.state = 'inactive';
    this.mimeType = 'audio/ogg';
    recorders.push(this);
  }
  start() { this.state = 'recording'; }
  stop() { this.state = 'inactive'; this.onstop?.(); }
}

const stream = () => ({ getTracks: () => tracks });
const mountApp = (app) => render(<Suspense fallback={<p>Loading</p>}>{React.createElement(APP_COMPONENTS[app])}</Suspense>);

beforeEach(() => {
  cleanup();
  filePut.mockReset().mockResolvedValue(undefined);
  tracks = [{ stop: vi.fn() }];
  getUserMedia = vi.fn(async () => stream());
  recorders = [];
  recorderThrows = false;
  photoBlob = new Blob(['photo'], { type: 'image/jpeg' });
  photoNull = false;
  mediaDevicesBefore = Object.getOwnPropertyDescriptor(window.navigator, 'mediaDevices');
  Object.defineProperty(window.navigator, 'mediaDevices', { configurable: true, value: { getUserMedia } });
  vi.stubGlobal('MediaRecorder', FakeMediaRecorder);
  vi.spyOn(URL, 'createObjectURL').mockImplementation(() => `blob:media-${Math.random()}`);
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage: vi.fn() });
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((callback) => callback(photoNull ? null : photoBlob));
  srcObjectBefore = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'srcObject');
  Object.defineProperty(HTMLMediaElement.prototype, 'srcObject', { configurable: true, writable: true, value: null });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  if (mediaDevicesBefore) Object.defineProperty(window.navigator, 'mediaDevices', mediaDevicesBefore);
  else delete window.navigator.mediaDevices;
  if (srcObjectBefore) Object.defineProperty(HTMLMediaElement.prototype, 'srcObject', srcObjectBefore);
  else delete HTMLMediaElement.prototype.srcObject;
});

describe('local media capture', () => {
  it('renders its lazy app entry points and explains local capture', async () => {
    mountApp('camera');
    expect(await screen.findByRole('button', { name: 'Enable camera' })).toBeTruthy();
    expect(screen.getByText(/Nothing is uploaded/)).toBeTruthy();
    cleanup();
    mountApp('recorder');
    expect(await screen.findByRole('button', { name: 'Enable microphone' })).toBeTruthy();
    expect(screen.getByText(/are not uploaded/)).toBeTruthy();
  });

  it('reports unsupported capture and permission errors without starting a stream', async () => {
    delete window.navigator.mediaDevices;
    const view = render(<MediaCapture mode="camera" />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable camera' }));
    expect((await screen.findByRole('status')).textContent).toMatch(/unavailable/);
    view.unmount();

    Object.defineProperty(window.navigator, 'mediaDevices', { configurable: true, value: { getUserMedia } });
    getUserMedia.mockRejectedValueOnce(Object.assign(new Error('denied'), { name: 'NotAllowedError' }));
    const permissionView = render(<MediaCapture mode="recorder" />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable microphone' }));
    expect((await screen.findByText(/Permission was denied/)).textContent).toContain('browser settings');
    permissionView.unmount();

    cleanup();
    Object.defineProperty(window.navigator, 'mediaDevices', { configurable: true, value: { getUserMedia } });
    getUserMedia.mockRejectedValueOnce(new Error('busy'));
    render(<MediaCapture mode="recorder" />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable microphone' }));
    expect((await screen.findByText(/Could not start capture/)).textContent).toContain('busy');
    cleanup();
    getUserMedia.mockRejectedValueOnce(new Error());
    render(<MediaCapture mode="recorder" />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable microphone' }));
    expect(await screen.findByText(/device unavailable/)).toBeTruthy();
  });

  it('stops a stream if permission resolves after the app closes', async () => {
    let resolveStream;
    getUserMedia.mockImplementationOnce(() => new Promise((resolve) => { resolveStream = resolve; }));
    const view = render(<MediaCapture />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable camera' }));
    fireEvent.click(screen.getByRole('button', { name: 'Waiting for permission…' }));
    expect(getUserMedia).toHaveBeenCalledTimes(1);
    view.unmount();
    await act(async () => { resolveStream(stream()); });
    expect(tracks[0].stop).toHaveBeenCalledTimes(1);

    let rejectPermission;
    getUserMedia.mockImplementationOnce(() => new Promise((_, reject) => { rejectPermission = reject; }));
    const rejectedView = render(<MediaCapture />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable camera' }));
    rejectedView.unmount();
    await act(async () => { rejectPermission(new Error('permission closed')); });
  });

  it('captures a still photo into the virtual disk and stops camera tracks', async () => {
    const view = render(<MediaCapture />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable camera' }));
    expect(await screen.findByRole('button', { name: 'Take photo' })).toBeTruthy();
    const video = screen.getByLabelText('Camera preview');
    Object.defineProperty(video, 'videoWidth', { configurable: true, value: 640 });
    Object.defineProperty(video, 'videoHeight', { configurable: true, value: 480 });
    fireEvent.click(screen.getByRole('button', { name: 'Take photo' }));
    expect(await screen.findByText(/Saved to \/Home\/Photos/)).toBeTruthy();
    expect(filePut).toHaveBeenCalledWith(expect.stringMatching(/^\/Home\/Photos\/.*\.jpg$/), photoBlob, 'image/jpeg');
    fireEvent.click(screen.getByRole('button', { name: 'Turn off' }));
    expect(tracks[0].stop).toHaveBeenCalledTimes(1);
    view.unmount();
  });

  it('reports camera startup and photo creation/save errors', async () => {
    const view = render(<MediaCapture />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable camera' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Take photo' }));
    expect(await screen.findByText(/camera is still starting/)).toBeTruthy();
    const video = screen.getByLabelText('Camera preview');
    Object.defineProperty(video, 'videoWidth', { configurable: true, value: 10 });
    Object.defineProperty(video, 'videoHeight', { configurable: true, value: 10 });
    photoNull = true;
    fireEvent.click(screen.getByRole('button', { name: 'Take photo' }));
    expect(await screen.findByText(/photo could not be created/)).toBeTruthy();
    photoNull = false;
    filePut.mockRejectedValueOnce(new Error('quota'));
    fireEvent.click(screen.getByRole('button', { name: 'Take photo' }));
    expect(await screen.findByText(/Save failed: quota/)).toBeTruthy();
    view.unmount();
  });

  it('records audio, saves its transcript sidecar, exposes captions and tears down tracks', async () => {
    const view = render(<MediaCapture mode="recorder" />);
    fireEvent.change(screen.getByLabelText('Optional transcript'), { target: { value: 'Hello there.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enable microphone' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Start recording' }));
    const recorder = recorders[0];
    recorder.ondataavailable({ data: new Blob([], { type: 'audio/ogg' }) });
    recorder.ondataavailable({ data: new Blob(['voice'], { type: 'audio/ogg' }) });
    fireEvent.click(screen.getByRole('button', { name: 'Stop recording' }));
    expect(await screen.findByText(/Saved to \/Home\/Recordings/)).toBeTruthy();
    await waitFor(() => expect(filePut).toHaveBeenCalledTimes(2));
    expect(filePut.mock.calls[0][0]).toMatch(/^\/Home\/Recordings\/.*\.ogg$/);
    expect(filePut.mock.calls[1]).toMatchObject([expect.stringMatching(/\.txt$/), expect.any(Blob), 'text/plain']);
    expect(screen.getByLabelText('Recorded audio preview').querySelector('track').getAttribute('src')).toMatch(/^data:text\/vtt/);
    fireEvent.click(screen.getByRole('button', { name: 'Turn off' }));
    expect(tracks[0].stop).toHaveBeenCalledTimes(1);
    view.unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalled();
  });

  it('records without a transcript and reports recorder and save failures', async () => {
    const view = render(<MediaCapture mode="recorder" />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable microphone' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Start recording' }));
    recorders[0].mimeType = '';
    recorders[0].ondataavailable({ data: new Blob(['voice']) });
    fireEvent.click(screen.getByRole('button', { name: 'Stop recording' }));
    expect(await screen.findByText(/Saved to \/Home\/Recordings/)).toBeTruthy();
    expect(filePut).toHaveBeenCalledTimes(1);
    view.unmount();

    recorderThrows = true;
    const failureView = render(<MediaCapture mode="recorder" />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable microphone' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Start recording' }));
    expect(await screen.findByText(/Recording is unavailable: format denied/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Turn off' }));
    failureView.unmount();

    recorderThrows = 'empty';
    const fallbackView = render(<MediaCapture mode="recorder" />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable microphone' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Start recording' }));
    expect(await screen.findByText(/unsupported format/)).toBeTruthy();
    fallbackView.unmount();

    cleanup();
    recorderThrows = false;
    const mp4View = render(<MediaCapture mode="recorder" />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable microphone' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Start recording' }));
    recorders.at(-1).mimeType = 'audio/mp4';
    recorders.at(-1).ondataavailable({ data: new Blob(['voice'], { type: 'audio/mp4' }) });
    fireEvent.click(screen.getByRole('button', { name: 'Stop recording' }));
    expect(await screen.findByText(/Saved to \/Home\/Recordings/)).toBeTruthy();
    expect(filePut.mock.calls.at(-1)[0]).toMatch(/^\/Home\/Recordings\/.*\.m4a$/);
    mp4View.unmount();

    cleanup();
    recorderThrows = false;
    filePut.mockRejectedValueOnce(new Error('quota'));
    render(<MediaCapture mode="recorder" />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable microphone' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Start recording' }));
    recorders.at(-1).ondataavailable({ data: new Blob(['voice']) });
    fireEvent.click(screen.getByRole('button', { name: 'Stop recording' }));
    expect(await screen.findByText(/Save failed: quota/)).toBeTruthy();
  });

  it('releases the previous recording preview when another recording replaces it', async () => {
    render(<MediaCapture mode="recorder" />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable microphone' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Start recording' }));
    recorders[0].ondataavailable({ data: new Blob(['one'], { type: 'audio/ogg' }) });
    fireEvent.click(screen.getByRole('button', { name: 'Stop recording' }));
    await screen.findByText(/Saved to/);
    const firstUrl = screen.getByLabelText('Recorded audio preview').getAttribute('src');
    fireEvent.click(screen.getByRole('button', { name: 'Start recording' }));
    recorders[1].ondataavailable({ data: new Blob(['two'], { type: 'audio/ogg' }) });
    fireEvent.click(screen.getByRole('button', { name: 'Stop recording' }));
    await waitFor(() => expect(URL.revokeObjectURL).toHaveBeenCalledWith(firstUrl));
  });

  it('stops an active recording and saves it when capture is turned off or the app closes', async () => {
    const view = render(<MediaCapture mode="recorder" />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable microphone' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Start recording' }));
    const recorder = recorders[0];
    recorder.ondataavailable({ data: new Blob(['voice'], { type: 'audio/ogg' }) });
    fireEvent.click(screen.getByRole('button', { name: 'Turn off' }));
    expect(recorder.state).toBe('inactive');
    await waitFor(() => expect(filePut).toHaveBeenCalled());
    view.unmount();

    cleanup();
    tracks = [{ stop: vi.fn() }];
    filePut.mockClear();
    const closingView = render(<MediaCapture mode="recorder" />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable microphone' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Start recording' }));
    const closingRecorder = recorders.at(-1);
    closingRecorder.ondataavailable({ data: new Blob(['closing'], { type: 'audio/ogg' }) });
    closingView.unmount();
    expect(closingRecorder.state).toBe('inactive');
    await waitFor(() => expect(filePut).toHaveBeenCalled());
    expect(tracks[0].stop).toHaveBeenCalledTimes(1);
  });

  it('does not update a closed recorder window when its final save fails', async () => {
    let rejectWrite;
    filePut.mockImplementationOnce(() => new Promise((_, reject) => { rejectWrite = reject; }));
    const view = render(<MediaCapture mode="recorder" />);
    fireEvent.click(screen.getByRole('button', { name: 'Enable microphone' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Start recording' }));
    recorders[0].ondataavailable({ data: new Blob(['voice']) });
    fireEvent.click(screen.getByRole('button', { name: 'Stop recording' }));
    view.unmount();
    await act(async () => { rejectWrite(new Error('quota')); });
    expect(filePut).toHaveBeenCalledOnce();
  });
});
