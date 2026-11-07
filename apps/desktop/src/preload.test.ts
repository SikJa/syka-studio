import { afterEach, describe, expect, it, vi } from 'vitest';
const electron = vi.hoisted(() => ({
  contextBridge: { exposeInMainWorld: vi.fn() },
  ipcRenderer: { sendSync: vi.fn(() => ({ok:false,error:'Editor preferences are private'})), send: vi.fn(), on: vi.fn(), removeListener: vi.fn() },
  webUtils: {getPathForFile:vi.fn()},
}));
vi.mock('electron', () => electron);
afterEach(() => {vi.unstubAllGlobals();vi.clearAllMocks();vi.resetModules();});
describe('preview preload isolation', () => {
  it('does not expose editor preferences to the internal renderer but keeps tool IPC', async () => {
    vi.stubGlobal('window',{location:{pathname:'/resources/app/web/preview-worker.html'},addEventListener:vi.fn()});
    await import('./preload');
    const bridge=electron.contextBridge.exposeInMainWorld.mock.calls[0][1];
    expect(bridge.preferences).toBeUndefined();
    bridge.send('dapi:preview-ready',{});
    expect(electron.ipcRenderer.send).toHaveBeenCalledWith('dapi:preview-ready',{});
    expect(electron.ipcRenderer.sendSync).not.toHaveBeenCalled();
  }, 15000);
  it('preserves durable editor preferences and does not swallow authorization failures', async () => {
    vi.stubGlobal('window',{location:{pathname:'/resources/app/web/index.html'},addEventListener:vi.fn()});
    await import('./preload');
    const bridge=electron.contextBridge.exposeInMainWorld.mock.calls[0][1];
    expect(()=>bridge.preferences.getItem('dspro.ui.model')).toThrow('Editor preferences are private');
  });
  it('reads every preference in one round trip and refreshes after focus', async () => {
    const win={location:{pathname:'/resources/app/web/index.html'},addEventListener:vi.fn()};
    vi.stubGlobal('window',win);
    electron.ipcRenderer.sendSync.mockImplementation(((_channel: string, request: {action:string}) => request.action==='all' ? {ok:true,values:{'dspro.ui.a':'1'}} : {ok:true}) as never);
    await import('./preload');
    const bridge=electron.contextBridge.exposeInMainWorld.mock.calls[0][1];
    expect(bridge.preferences.getItem('dspro.ui.a')).toBe('1');
    expect(bridge.preferences.getItem('dspro.ui.b')).toBeNull();
    bridge.preferences.setItem('dspro.ui.b','2');
    expect(bridge.preferences.getItem('dspro.ui.b')).toBe('2');
    expect(electron.ipcRenderer.sendSync).toHaveBeenCalledTimes(2);
    win.addEventListener.mock.calls[0][1]();
    bridge.preferences.getItem('dspro.ui.a');
    expect(electron.ipcRenderer.sendSync).toHaveBeenCalledTimes(3);
  });
});
