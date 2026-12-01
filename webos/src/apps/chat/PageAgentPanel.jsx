import React, { useRef, useState } from 'react';
import {
  clearPageAgentToken, executePageAgentTask, hasPageAgentToken, loadPageAgentConfig,
  isStandaloneWindow, MAX_PAGE_AGENT_TASK_LENGTH,
  pageAgentExtensionStatus, savePageAgentConfig, savePageAgentToken, stopPageAgentTask,
} from './pageAgentBridge.js';

const CHROME_STORE = 'https://chromewebstore.google.com/detail/page-agent-ext/akldabonmimlicnjlflnapfeklbfemhj';
const DOCS = 'https://github.com/alibaba/page-agent';
const API_DOCS = 'https://github.com/alibaba/page-agent/blob/main/packages/extension/docs/extension_api.md';
const MAX_ACTIVITY_ENTRIES = 8;

function activityLabel(activity) {
  if (!activity || typeof activity.type !== 'string') return 'Agent activity';
  if (activity.type === 'executing' || activity.type === 'executed') {
    const tool = typeof activity.tool === 'string' ? activity.tool : 'browser action';
    return `${activity.type === 'executing' ? 'Running' : 'Completed'}: ${tool}`;
  }
  if (activity.type === 'retrying') return 'Retrying provider request';
  if (activity.type === 'thinking') return 'Thinking';
  if (activity.type === 'error') return 'Agent reported an error';
  return 'Agent activity';
}

export default function PageAgentPanel() {
  const [config, setConfig] = useState(loadPageAgentConfig);
  const [apiKey, setApiKey] = useState('');
  const [token, setToken] = useState('');
  const [task, setTask] = useState('');
  const [consent, setConsent] = useState(false);
  const [extension, setExtension] = useState(() => pageAgentExtensionStatus());
  const [connectedToken, setConnectedToken] = useState(hasPageAgentToken);
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState('');
  const [activity, setActivity] = useState([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const runId = useRef(0);
  const stoppedRun = useRef(null);
  const activityId = useRef(0);
  const standalone = isStandaloneWindow();
  const providerDestination = config.baseURL;

  const refreshExtension = () => {
    setExtension(pageAgentExtensionStatus());
    setConnectedToken(hasPageAgentToken());
  };

  const saveProvider = () => {
    const saved = savePageAgentConfig(config);
    if (!saved.ok) {
      setError(saved.error?.message || 'Could not save provider settings.');
      return;
    }
    setConfig(saved.config);
    setConsent(false);
    setNotice('Provider settings saved locally. The API key remains in memory only.');
    setError('');
  };
  const connectExtension = () => {
    const saved = savePageAgentToken(token);
    if (!saved.ok) {
      setError(saved.error?.message || 'Could not save the extension token.');
      return;
    }
    setToken('');
    setConnectedToken(true);
    setNotice('Extension token saved. Reload this WebOS tab so the extension can re-check authorization.');
    setError('');
  };
  const disconnectExtension = () => {
    clearPageAgentToken();
    setConnectedToken(false);
    setExtension({ available: false, version: '' });
    setConsent(false);
    setNotice('Page Agent authorization removed from this WebOS origin.');
    setError('');
  };
  const run = async () => {
    const currentRun = ++runId.current;
    stoppedRun.current = null;
    setBusy(true);
    setConsent(false);
    setStatus('running');
    setResult('');
    setActivity([]);
    setError('');
    setNotice('');
    executePageAgentTask(task, {
        ...config, apiKey: apiKey.trim(), onStatusChange: (nextStatus) => {
          if (currentRun !== runId.current || stoppedRun.current === currentRun) return;
          setStatus(nextStatus);
        },
        onActivity: (item) => {
          if (currentRun !== runId.current || stoppedRun.current === currentRun) return;
          setActivity((items) => [...items.slice(-(MAX_ACTIVITY_ENTRIES - 1)), {
            id: ++activityId.current, label: activityLabel(item),
          }]);
        },
      }).then((outcome) => {
      if (currentRun !== runId.current || stoppedRun.current === currentRun) return;
      setStatus(outcome?.success ? 'completed' : 'error');
      setResult(typeof outcome?.data === 'string' ? outcome.data : 'The agent returned no text result.');
    }).catch((err) => {
      if (currentRun !== runId.current || stoppedRun.current === currentRun) return;
      setStatus('error');
      setError(err?.message || 'The browser task failed.');
    }).finally(() => {
      if (currentRun !== runId.current) return;
      if (stoppedRun.current === currentRun) setStatus('stopped');
      setBusy(false);
    });
  };
  const stop = () => {
    stoppedRun.current = runId.current;
    try { stopPageAgentTask(); } catch { /* extension may have disconnected */ }
    setStatus('stopping');
  };

  return (
    <section className="pa-panel" aria-label="Page Agent browser assistant">
      <div className="pa-heading">
        <div>
          <h2>Browser Agent</h2>
          <p>Natural-language tasks across browser tabs assigned to Page Agent, powered by Alibaba Page Agent.</p>
        </div>
        <span className={`pa-status ${extension.available ? 'ready' : ''}`}>
          {extension.available ? `Connected · ${extension.version || 'Page Agent'}` : 'Extension unavailable'}
        </span>
      </div>
      <div className="pa-callout">
        <strong>Scope, safety and privacy</strong>
        <p>Page Agent's extension has broad browser permissions. Page content and your
          instruction may be sent to the model provider you configure. Do not use it on
          password, payment, health, or other sensitive pages. Review publisher and
          permissions before installing.</p>
        <p>The extension controls tabs assigned to its task group. This integration
          excludes the initial WebOS shell tab and does not enable experimental all-tabs
          access. Agent instructions are not a security boundary: review actions and
          stop the task if it behaves unexpectedly.</p>
        <p>This does not control WebOS Browser's cross-origin iframe contents. The official
          extension supports normal browser windows, not installed PWA app windows.</p>
        <div className="pa-links">
          <a href={CHROME_STORE} target="_blank" rel="noopener noreferrer"
            aria-label="Install Page Agent extension; opens in a new window">
            Install Page Agent extension (opens in a new window) ↗
          </a>
          <a href={DOCS} target="_blank" rel="noopener noreferrer"
            aria-label="Official project; opens in a new window">
            Official project (opens in a new window) ↗
          </a>
          <a href={API_DOCS} target="_blank" rel="noopener noreferrer"
            aria-label="Extension API and limitations; opens in a new window">
            Extension API and limitations (opens in a new window) ↗
          </a>
        </div>
      </div>
      <div className="pa-config">
        <div className="pa-section-head"><strong>Extension authorization</strong>
          <button type="button" className="btn slim" onClick={refreshExtension}>Refresh status</button>
        </div>
        {standalone && <p className="pa-note">This is an installed PWA window. The extension API does not support PWA app windows; open WebOS in a normal browser tab.</p>}
        <label><span>Authorization token copied from the extension side panel</span>
          <input id="pa-extension-token" type="password" aria-label="Authorization token copied from the extension side panel" value={token}
            onChange={(event) => setToken(event.target.value)}
            placeholder={connectedToken ? 'Token saved on this origin' : 'Paste extension authorization token'} autoComplete="off" />
        </label>
        <div className="pa-actions">
          <button type="button" className="btn" onClick={connectExtension} disabled={!token.trim()}>Save token</button>
          <button type="button" className="btn" onClick={disconnectExtension} disabled={!connectedToken}>Disconnect</button>
        </div>
        <small>The token is stored locally under Page Agent's required key. It is not synced.
          Scripts executing on this origin can read it, so authorize only trusted installations.</small>
      </div>
      <div className="pa-config">
        <strong>Model provider</strong>
        <label><span>OpenAI-compatible base URL</span>
          <input id="pa-provider-url" type="url" aria-label="OpenAI-compatible base URL" autoComplete="url" value={config.baseURL}
            onChange={(event) => {
              setConfig((current) => ({ ...current, baseURL: event.target.value }));
              setConsent(false);
            }}
            placeholder="https://your-provider-host/v1 or your local model endpoint" />
        </label>
        <label><span>Model</span>
          <input id="pa-provider-model" aria-label="Model" autoComplete="off" value={config.model}
            onChange={(event) => {
              setConfig((current) => ({ ...current, model: event.target.value }));
              setConsent(false);
            }}
            placeholder="Your model ID" />
        </label>
        <label><span>API key (session only)</span>
          <input id="pa-provider-key" type="password" aria-label="API key (session only)" value={apiKey}
            onChange={(event) => {
              setApiKey(event.target.value);
              setConsent(false);
            }}
            placeholder="Optional for local providers; never saved" autoComplete="off" />
        </label>
        <div className="pa-actions">
          <button type="button" className="btn" onClick={saveProvider}>Save provider settings</button>
          <span className="pa-subtle">Endpoint and model are stored locally; API key is memory-only.</span>
        </div>
      </div>
      <div className="pa-task">
        <label htmlFor="pa-task"><strong>What should the agent do?</strong></label>
        <textarea id="pa-task" value={task} onChange={(event) => {
          setTask(event.target.value);
          setConsent(false);
        }}
          rows={3} maxLength={MAX_PAGE_AGENT_TASK_LENGTH} disabled={busy || standalone}
          placeholder="Example: Find the official WebAssembly component model docs and summarize key concepts." />
        <label className="pa-consent">
          <input id="pa-agent-consent" type="checkbox" aria-label="Consent to sending page content and task to the configured provider" checked={consent}
            onChange={(event) => setConsent(event.target.checked)} />
          <span>I understand that page contents and my instruction may be sent to {providerDestination}, and the agent can interact with assigned browser tabs.</span>
        </label>
        {!connectedToken && <p className="pa-note">Save an extension authorization token before running a browser task.</p>}
        <div className="pa-actions">
          {busy ? <button type="button" className="btn" onClick={stop} disabled={status === 'stopping'}>{status === 'stopping' ? 'Stopping' : 'Stop task'}</button>
            : <button type="button" className="btn accent" onClick={run}
                disabled={!task.trim() || !config.baseURL.trim() || !config.model.trim() || !extension.available || !connectedToken || !consent || standalone}>Run browser task</button>}
          <span className="pa-subtle">Each run is explicit and requires a fresh disclosure acknowledgement.</span>
        </div>
      </div>
      {notice && <p className="pa-notice" role="status">{notice}</p>}
      {error && <p className="pa-error" role="alert">{error}</p>}
      {activity.length > 0 && <div className="pa-activity" aria-live="polite">
        <strong>Activity</strong>{activity.map((item) => <p key={item.id}>{item.label}</p>)}
      </div>}
      {(result || status !== 'idle') && <div className="pa-result">
        <strong>Result · {status}</strong>{result && <pre>{result}</pre>}
      </div>}
    </section>
  );
}
