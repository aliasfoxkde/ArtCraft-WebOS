// Notepad: notes list (search/recency/delete-arm), the editor with autosave,
// markdown preview for .md-titled notes, and Save-to-Files export over a
// mocked disk. notes.js is the real store (pure fns covered in app-libs).
import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act, fireEvent, cleanup } from '@testing-library/react';

const h = vi.hoisted(() => ({ files: new Map(), failGet: false }));

vi.mock('../src/os/db.js', () => ({
  fileGet: async (path) => {
    if (h.failGet) throw new Error('disk gone');
    return h.files.has(path) ? { blob: h.files.get(path), type: 'text/markdown' } : null;
  },
  filePut: async (path, blob) => { h.files.set(path, blob); },
}));

import Notepad from '../src/apps/notepad/Notepad.jsx';

beforeEach(() => {
  cleanup();
  localStorage.clear();
  document.body.innerHTML = '';
  h.files.clear();
  h.failGet = false;
});

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const flushSave = async () => {
  // autosave debounces persistState by 400 ms
  await act(async () => { await new Promise((r) => setTimeout(r, 450)); });
};

describe('Notepad', () => {
  it('seeds the welcome note on first open', () => {
    render(<Notepad />);
    expect(screen.getByDisplayValue('Welcome')).toBeTruthy();
    expect(document.querySelector('.np-item-snippet').textContent).toContain('they persist');
    expect(screen.getByText('just now')).toBeTruthy();
    expect(localStorage.getItem('webos.notepad.v1')).toBeNull(); // seed isn't persisted until an edit
  });

  it('edits autosave to localStorage with live counters', async () => {
    render(<Notepad />);
    const box = screen.getByLabelText('Note text');
    fireEvent.change(box, { target: { value: 'one two three' } });
    expect(screen.getByText('13 chars · 3 words')).toBeTruthy();
    await flushSave();
    const saved = JSON.parse(localStorage.getItem('webos.notepad.v1'));
    expect(saved.notes[0].text).toBe('one two three');
    expect(saved.notes[0].title).toBe('Welcome');
    expect(screen.getByRole('status').textContent).toBe('Saved in this browser');
  });

  it('flushes the pending autosave when the Notepad window closes', () => {
    let closeGuard;
    const { unmount } = render(<Notepad windowId={16} registerCloseGuard={(_id, guard) => { closeGuard = guard; }} />);
    fireEvent.change(screen.getByLabelText('Note text'), { target: { value: 'saved on close' } });
    let canClose;
    act(() => { canClose = closeGuard(); });

    expect(canClose).toBe(true);
    unmount();

    const saved = JSON.parse(localStorage.getItem('webos.notepad.v1'));
    expect(saved.notes[0].text).toBe('saved on close');
  });

  it('closes immediately when there are no pending edits', () => {
    let closeGuard;
    render(<Notepad windowId={15} registerCloseGuard={(_id, guard) => { closeGuard = guard; }} />);
    expect(closeGuard()).toBe(true);
  });

  it('prompts before browser navigation when a pending write still fails', () => {
    const setItem = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('storage is blocked', 'QuotaExceededError');
    });
    try {
      render(<Notepad />);
      fireEvent.change(screen.getByLabelText('Note text'), { target: { value: 'preserve me before navigation' } });

      const event = new Event('beforeunload', { bubbles: true, cancelable: true });
      act(() => { window.dispatchEvent(event); });

      expect(event.defaultPrevented).toBe(true);
      expect(event.returnValue).toBe('');
    } finally {
      setItem.mockRestore();
    }
  });

  it('does not prompt before browser navigation when there are no pending edits', () => {
    render(<Notepad />);
    const event = new Event('beforeunload', { bubbles: true, cancelable: true });

    act(() => { window.dispatchEvent(event); });

    expect(event.defaultPrevented).toBe(false);
  });

  it('removes its browser-navigation guard when the component unmounts', () => {
    const setItem = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('storage is blocked', 'QuotaExceededError');
    });
    try {
      const { unmount } = render(<Notepad />);
      fireEvent.change(screen.getByLabelText('Note text'), { target: { value: 'pending until unmount' } });
      unmount();

      const event = new Event('beforeunload', { bubbles: true, cancelable: true });
      window.dispatchEvent(event);

      expect(event.defaultPrevented).toBe(false);
    } finally {
      setItem.mockRestore();
    }
  });

  it('keeps the browser-navigation guard active while another Notepad is mounted', () => {
    const setItem = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('storage is blocked', 'QuotaExceededError');
    });
    try {
      const first = render(<Notepad />);
      const second = render(<Notepad />);
      screen.getAllByLabelText('Note text').forEach((field, index) => {
        fireEvent.change(field, { target: { value: `pending note ${index}` } });
      });

      first.unmount();
      const event = new Event('beforeunload', { bubbles: true, cancelable: true });
      window.dispatchEvent(event);

      expect(event.defaultPrevented).toBe(true);
      second.unmount();
      const afterUnmount = new Event('beforeunload', { bubbles: true, cancelable: true });
      window.dispatchEvent(afterUnmount);
      expect(afterUnmount.defaultPrevented).toBe(false);
    } finally {
      setItem.mockRestore();
    }
  });

  it('offers an explicit discard choice when the close-time write exceeds the cap', () => {
    let closeGuard;
    const confirm = vi.fn(() => false);
    vi.stubGlobal('confirm', confirm);
    render(<Notepad windowId={18} registerCloseGuard={(_id, guard) => { closeGuard = guard; }} />);
    fireEvent.change(screen.getByLabelText('Note text'), { target: { value: 'x'.repeat(1_500_001) } });

    let canClose;
    act(() => { canClose = closeGuard(); });
    expect(canClose).toBe(false);
    expect(confirm.mock.calls[0][0]).toMatch(/1\.5M-character limit/);
  });

  it('allows browser navigation after a pending write flushes', () => {
    render(<Notepad />);
    fireEvent.change(screen.getByLabelText('Note text'), { target: { value: 'saved before navigation' } });

    const event = new Event('beforeunload', { bubbles: true, cancelable: true });
    act(() => { window.dispatchEvent(event); });

    expect(event.defaultPrevented).toBe(false);
    expect(JSON.parse(localStorage.getItem('webos.notepad.v1')).notes[0].text).toBe('saved before navigation');
  });

  it('keeps the window open when the final close-time write fails', async () => {
    let closeGuard;
    const registerCloseGuard = vi.fn((_id, guard) => {
      closeGuard = guard;
      return () => {};
    });
    const setItem = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('storage is blocked', 'QuotaExceededError');
    });
    const confirm = vi.fn(() => false);
    vi.stubGlobal('confirm', confirm);
    try {
      render(<Notepad windowId={17} registerCloseGuard={registerCloseGuard} />);
      expect(registerCloseGuard).toHaveBeenCalledWith(17, expect.any(Function));
      fireEvent.change(screen.getByLabelText('Note text'), { target: { value: 'must not disappear silently' } });

      await flushSave();
      let canClose;
      act(() => { canClose = closeGuard(); });

      expect(canClose).toBe(false);
      expect(confirm).toHaveBeenCalledOnce();
      expect(screen.getByRole('status').textContent).toMatch(/autosave failed.*browser storage/i);
      expect(confirm.mock.calls[0][0]).toMatch(/discard the unsaved changes/);

      confirm.mockReturnValue(true);
      act(() => { canClose = closeGuard(); });
      expect(canClose).toBe(true);
    } finally {
      setItem.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it('announces when browser storage rejects an autosave', async () => {
    const setItem = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('storage is blocked', 'QuotaExceededError');
    });
    try {
      render(<Notepad />);
      fireEvent.change(screen.getByLabelText('Note text'), { target: { value: 'unsaved text' } });

      await flushSave();

      const status = screen.getByRole('status');
      expect(status.textContent).toMatch(/autosave failed.*browser storage/i);
      expect(status.getAttribute('aria-live')).toBe('polite');
    } finally {
      setItem.mockRestore();
    }
  });

  it('explains when notes exceed the autosave size limit', async () => {
    render(<Notepad />);
    fireEvent.change(screen.getByLabelText('Note text'), { target: { value: 'x'.repeat(1_500_001) } });

    await flushSave();

    expect(screen.getByRole('status').textContent).toMatch(/autosave failed.*1\.5M-character limit/i);
    expect(localStorage.getItem('webos.notepad.v1')).toBeNull();
  });

  it('creates uniquely-named notes and switches by click', () => {
    render(<Notepad />);
    fireEvent.click(screen.getByTitle('New note'));
    expect(screen.getByDisplayValue('Untitled')).toBeTruthy();
    fireEvent.click(screen.getByTitle('New note'));
    expect(screen.getByDisplayValue('Untitled 2')).toBeTruthy(); // deduped
    // the list now has three entries; click the first note back on
    fireEvent.click(screen.getByText('Welcome'));
    expect(screen.getByDisplayValue('Welcome')).toBeTruthy();
    expect(screen.getByRole('option', { selected: true }).textContent).toContain('Welcome');
  });

  it('search filters the list and reports empty queries honestly', () => {
    render(<Notepad />);
    fireEvent.change(screen.getByLabelText('Search notes'), { target: { value: 'zzz' } });
    expect(screen.getByText(/No notes match .zzz./)).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Search notes'), { target: { value: '' } });
    expect(screen.getByText('Welcome')).toBeTruthy();
  });

  it('renaming to a .md title enables the markdown preview; editing back drops it', () => {
    render(<Notepad />);
    expect(screen.queryByRole('group', { name: 'Note view' })).toBeNull(); // .txt title: no preview
    fireEvent.change(screen.getByLabelText('Note title'), { target: { value: 'ideas.md' } });
    expect(screen.getByRole('group', { name: 'Note view' })).toBeTruthy();
    expect(screen.getByText('markdown preview available')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Preview' }));
    // the welcome note's markdown renders as elements, not raw source
    expect(screen.getByText('Markdown works')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Note title'), { target: { value: 'plain.txt' } });
    // derived mode: preview drops itself when the title leaves .md
    expect(screen.queryByRole('group', { name: 'Note view' })).toBeNull();
    expect(screen.getByLabelText('Note text')).toBeTruthy();
  });

  it('returns from the mobile note list to the editor on Enter', () => {
    render(<Notepad />);
    fireEvent.change(screen.getByLabelText('Note title'), { target: { value: 'ideas.md' } });
    fireEvent.click(screen.getByRole('button', { name: 'Preview' }));
    fireEvent.click(screen.getByRole('button', { name: 'Show notes' }));
    expect(document.activeElement).toBe(screen.getByLabelText('Search notes'));

    fireEvent.keyDown(screen.getByRole('option', { selected: true }), { key: 'Enter' });

    expect(document.querySelector('.notepad').classList.contains('mobile-notes-open')).toBe(false);
    expect(screen.queryByText('Markdown works')).toBeNull();
    expect(screen.getByLabelText('Note text')).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText('Note text'));
  });

  it('deletes with a two-click arm; the last deletion reseeds a fresh note', () => {
    render(<Notepad />);
    const del = () => screen.getByLabelText('Delete Welcome');
    fireEvent.click(del());
    expect(screen.getByLabelText(/Confirm delete Welcome/)).toBeTruthy(); // armed
    expect(screen.getByDisplayValue('Welcome')).toBeTruthy(); // still there
    fireEvent.click(screen.getByLabelText(/Confirm delete Welcome/));
    expect(screen.getByDisplayValue('Untitled')).toBeTruthy(); // fresh note took its place
    expect(screen.queryByText('Welcome')).toBeNull();
  });

  it('Save to Files exports markdown into /Home with collision-avoiding names', async () => {
    render(<Notepad />);
    fireEvent.click(screen.getByText('Save to Files'));
    await act(async () => {});
    expect(h.files.has('/Home/Welcome.md')).toBe(true);
    expect(screen.getByText('saved Welcome.md → Files')).toBeTruthy();

    fireEvent.click(screen.getByText('Save to Files'));
    await act(async () => {});
    expect(h.files.has('/Home/Welcome-2.md')).toBe(true); // first export taken
    expect(screen.getByText('saved Welcome-2.md → Files')).toBeTruthy();
  });

  it('Ctrl+S exports too', async () => {
    render(<Notepad />);
    fireEvent.keyDown(screen.getByLabelText('Note text'), { key: 's', ctrlKey: true });
    await act(async () => {});
    expect(h.files.has('/Home/Welcome.md')).toBe(true);
  });

  it('list snippets show the first non-empty line or empty note', () => {
    render(<Notepad />);
    // the snippet mirrors the note body (it lives in the textarea too)
    expect(document.querySelector('.np-item-snippet').textContent).toContain('they persist');
    fireEvent.change(screen.getByLabelText('Note text'), { target: { value: '' } });
    expect(screen.getByText('empty note')).toBeTruthy();
  });
});

describe('Notepad — remaining surfaces', () => {
  it('relative timestamps cover the hours and days branches', () => {
    localStorage.setItem('webos.notepad.v1', JSON.stringify({
      activeId: 'n1',
      notes: [
        { id: 'n1', title: 'Hours', text: 'h', created: Date.now() - 2 * 3600 * 1000, mtime: Date.now() - 2 * 3600 * 1000 },
        { id: 'n2', title: 'Days', text: 'd', created: Date.now() - 3 * 86400 * 1000, mtime: Date.now() - 3 * 86400 * 1000 },
      ],
    }));
    render(<Notepad />);
    expect(screen.getByText('2h ago')).toBeTruthy();
    expect(screen.getByText('3d ago')).toBeTruthy();
  });

  it('Enter on a focused list row selects it; double-clicking ✕ neither selects nor deletes', () => {
    render(<Notepad />);
    fireEvent.click(screen.getByTitle('New note')); // active = Untitled
    const welcomeRow = screen.getByText('Welcome').closest('[role="option"]');
    fireEvent.keyDown(welcomeRow, { key: 'Enter' });
    expect(screen.getByRole('option', { selected: true }).textContent).toContain('Welcome');

    const untitledRow = screen.getByText('Untitled').closest('[role="option"]');
    const untitledDel = [...untitledRow.querySelectorAll('button')].find((b) => b.getAttribute('aria-label')?.startsWith('Delete'));
    fireEvent.doubleClick(untitledDel); // propagation stops — the row is not selected
    expect(screen.getByRole('option', { selected: true }).textContent).toContain('Welcome');
    expect(screen.getByText('Untitled')).toBeTruthy(); // and nothing was deleted
  });

  it('markdown mode toggles back to the textarea via Edit', () => {
    render(<Notepad />);
    fireEvent.change(screen.getByLabelText('Note title'), { target: { value: 'ideas.md' } });
    fireEvent.click(screen.getByRole('button', { name: 'Preview' }));
    expect(screen.queryByLabelText('Note text')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(screen.getByLabelText('Note text')).toBeTruthy();
  });

  it('a failing disk surfaces "export failed" instead of crashing', async () => {
    h.failGet = true;
    render(<Notepad />);
    fireEvent.click(screen.getByText('Save to Files'));
    await act(async () => {});
    expect(screen.getByText('export failed: disk gone')).toBeTruthy();
    expect(h.files.size).toBe(0);
  });
});

describe('Notepad — empty-state branches', () => {
  it('a filter matching nothing shows the no-match notice', async () => {
    render(<Notepad />);
    const filter = screen.getByLabelText('Search notes');
    fireEvent.change(filter, { target: { value: 'zzz-no-match' } });
    expect(screen.getByText(/No notes match/)).toBeTruthy();
    // clearing restores the list
    fireEvent.change(filter, { target: { value: '' } });
    expect(screen.queryByText(/No notes match/)).toBeNull();
  });

  it('with zero notes the empty state offers Create', async () => {
    localStorage.setItem('webos.notepad.v1', JSON.stringify({ notes: [], activeId: null, nextId: 1 }));
    render(<Notepad />);
    await act(async () => {});
    expect(screen.getByText('No notes yet.')).toBeTruthy();
    fireEvent.click(screen.getByText('Create one'));
    expect(screen.queryByText('No notes yet.')).toBeNull();
  });
});
