import { EventEmitter } from 'node:events';
import { describe, expect, it, vi } from 'vitest';
import { UpdateController, UpdateSourceError, newerVersion, validUpdateRepo } from './update-controller';

function setup(load = vi.fn(async () => ({ tag_name: 'v1.1.0', assets: [{ name: 'RELEASES' }, { name: 'SykaStudio-1.1.0-full.nupkg' }] }))) {
  const driver = Object.assign(new EventEmitter(), { setFeedURL: vi.fn(), checkForUpdates: vi.fn(), quitAndInstall: vi.fn() });
  const changed = vi.fn();
  const controller = new UpdateController({ version: '1.0.0', repo: 'SikJa/syka-studio', enabled: true, driver, loadRelease: load, changed });
  return { controller, driver, load, changed };
}
describe('Syka update lifecycle', () => {
  it('discovers a stable installer without Squirrel and never invokes its native downloader',async()=>{
    const {driver,changed}=setup();
    const controller=new UpdateController({version:'1.0.0',repo:'SikJa/syka-studio',enabled:true,externalInstaller:true,driver,changed,
      loadRelease:async()=>({tag_name:'v1.1.0',assets:[{name:'Syka-Studio-x64-Setup.exe'}]})});
    expect(await controller.check()).toMatchObject({phase:'available',installation:'installer',availableVersion:'1.1.0'});
    expect(()=>controller.download()).toThrow('instalador oficial');
    expect(driver.checkForUpdates).not.toHaveBeenCalled();controller.stop();
  });
  it('keeps the app open and says so when the downloaded Setup cannot start',async()=>{
    const {driver,changed}=setup();
    const quit=vi.fn(),launch=vi.fn().mockRejectedValueOnce(new Error('EACCES')).mockResolvedValueOnce(undefined);
    const controller=new UpdateController({version:'1.0.0',repo:'SikJa/syka-studio',enabled:true,externalInstaller:true,driver,changed,
      installer:{download:async()=>'C:/tmp/Setup.exe',launch,quit},loadRelease:async()=>({tag_name:'v1.1.0',assets:[{name:'Syka-Studio-x64-Setup.exe'}]})});
    expect(await controller.check()).toMatchObject({phase:'available',message:expect.stringContaining('no se actualiza sola')});
    controller.download();await Promise.resolve();await Promise.resolve();
    await expect(controller.install()).rejects.toThrow('No se pudo abrir el instalador');
    expect(quit).not.toHaveBeenCalled();expect(controller.snapshot()).toMatchObject({phase:'error',availableVersion:'1.1.0'});
    // The download can be repeated, and a Setup that starts closes the app.
    controller.download();await Promise.resolve();await Promise.resolve();
    await controller.install();expect(quit).toHaveBeenCalledTimes(1);controller.stop();
  });
  it('downloads the official Setup without Squirrel, reports progress and starts it on install',async()=>{
    const {driver,changed}=setup();
    let progress:(fraction:number)=>void=()=>{};let finish:(path:string)=>void=()=>{};
    const download=vi.fn((_feed:string,onProgress:(fraction:number)=>void)=>{progress=onProgress;return new Promise<string>(resolve=>{finish=resolve;});});
    const launch=vi.fn(),quit=vi.fn();
    const controller=new UpdateController({version:'1.0.0',repo:'SikJa/syka-studio',enabled:true,externalInstaller:true,driver,changed,
      installer:{download,launch,quit},loadRelease:async()=>({tag_name:'v1.1.0',assets:[{name:'Syka-Studio-x64-Setup.exe'}]})});
    await controller.check();
    expect(controller.download()).toMatchObject({phase:'downloading',progress:0});
    expect(download).toHaveBeenCalledWith('https://github.com/SikJa/syka-studio/releases/download/v1.1.0',expect.any(Function));
    controller.download();expect(download).toHaveBeenCalledTimes(1);
    progress(0.426);expect(controller.snapshot().progress).toBe(0.42);
    expect(()=>controller.install()).toThrow();
    finish('C:/tmp/syka-studio-update/Syka-Studio-x64-Setup.exe');await Promise.resolve();await Promise.resolve();
    expect(controller.snapshot()).toMatchObject({phase:'ready'});
    controller.install();
    expect(launch).toHaveBeenCalledWith('C:/tmp/syka-studio-update/Syka-Studio-x64-Setup.exe');expect(quit).toHaveBeenCalledTimes(1);
    expect(driver.quitAndInstall).not.toHaveBeenCalled();controller.stop();
  });
  it('checks metadata without downloading, downloads once on request and only installs when ready', async () => {
    const { controller, driver } = setup();
    expect(() => controller.install()).toThrow();
    expect(() => controller.download()).toThrow();
    expect((await controller.check()).phase).toBe('available');
    expect(driver.checkForUpdates).not.toHaveBeenCalled();
    expect(driver.quitAndInstall).not.toHaveBeenCalled();
    controller.download(); controller.download();
    expect(driver.checkForUpdates).toHaveBeenCalledTimes(1);
    expect(driver.setFeedURL).toHaveBeenCalledWith({ url: 'https://github.com/SikJa/syka-studio/releases/download/v1.1.0' });
    driver.emit('update-downloaded');
    expect(controller.snapshot().phase).toBe('ready');
    expect(driver.quitAndInstall).not.toHaveBeenCalled();
    controller.install();
    expect(driver.quitAndInstall).toHaveBeenCalledTimes(1);
    controller.stop();
  });
  it('deduplicates concurrent requests and retains downloaded state on another check', async () => {
    const { controller, load, driver } = setup();
    await Promise.all([controller.check(), controller.check(), controller.check()]);
    expect(load).toHaveBeenCalledTimes(1);
    controller.download(); driver.emit('update-downloaded');
    await controller.check();
    expect(controller.snapshot().phase).toBe('ready'); controller.stop();
  });
  it('does not act on prereleases, drafts, old versions or incomplete packages', async () => {
    for (const release of [null, { tag_name: 'v1.1.0', prerelease: true }, { tag_name: 'v1.1.0', draft: true }, { tag_name: 'v0.9.0' }]) {
      const { controller, driver } = setup(vi.fn(async () => release) as never);
      expect((await controller.check()).phase).toBe('idle');
      expect(driver.checkForUpdates).not.toHaveBeenCalled(); controller.stop();
    }
    const { controller } = setup(vi.fn(async () => ({ tag_name: 'v1.1.0', assets: [] })));
    expect((await controller.check()).phase).toBe('error'); controller.stop();
  });
  it('reports an unreadable update repository instead of claiming the app is up to date', async () => {
    const { controller } = setup(vi.fn(async () => { throw new UpdateSourceError('repositorio privado'); }));
    const state = await controller.check();
    expect(state.phase).toBe('error');
    expect(state.message).toBe('repositorio privado');
    controller.stop();
  });
  it('recovers from download failures without surfacing raw native errors', async () => {
    const { controller, driver } = setup();
    await controller.check(); controller.download(); driver.emit('error', Error('private machine path'));
    expect(controller.snapshot().phase).toBe('error');
    expect(controller.snapshot().message).not.toContain('private');
    controller.download(); expect(driver.checkForUpdates).toHaveBeenCalledTimes(2); controller.stop();
  });
  it('never checks an upstream repo or an uninstalled build', async () => {
    const { driver, load, changed } = setup();
    const disabled = new UpdateController({ version: '1.0.0', repo: 'diffusionstudio/editor', enabled: true, driver, loadRelease: load, changed });
    expect((await disabled.check()).phase).toBe('disabled'); expect(load).not.toHaveBeenCalled(); disabled.stop();
  });
  it('removes native listeners and ignores metadata resolving after shutdown', async () => {
    let complete!: (value: never) => void;
    const { controller, driver } = setup(vi.fn(() => new Promise(resolve => { complete = resolve; })) as never);
    const checking = controller.check(); controller.stop(); complete(null as never); await checking;
    expect(driver.listenerCount('update-downloaded')).toBe(0);
    expect(controller.snapshot().phase).toBe('checking');
  });
});
describe('update source validation', () => {
  it('compares numeric versions and rejects malformed/prerelease tags', () => {
    expect(newerVersion('v1.10.0', '1.9.9')).toBe(true);
    expect(newerVersion('v1.0.0', '1.0.0')).toBe(false);
    expect(newerVersion('v1.1.0-beta.1', '1.0.0')).toBe(false);
    expect(newerVersion('v1.1.0/../../other', '1.0.0')).toBe(false);
  });
  it('rejects credentials, URL injection, upstream and extra path segments', () => {
    expect(validUpdateRepo('SikJa/syka-studio')).toBe(true);
    for (const repo of ['https://github.com/SikJa/app', 'a/b/c', 'a/b?x=1', 'DiffusionStudio/editor', 'a:b/app']) expect(validUpdateRepo(repo)).toBe(false);
  });
});
