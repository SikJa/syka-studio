/* MPL-2.0. Project trash is authoritative; external bookkeeping is best effort. */

/** Errors of the folder itself (not a project, not a path): trying again cannot help. */
const NOT_A_PROJECT = /No encontramos un proyecto|ruta absoluta/;
const RETRY_DELAYS_MS = [400, 800, 1200];

export async function deleteProjectWithCleanup(dir: string, operations: {
  trash(dir: string): Promise<string>;
  cleanupChats(projectId: string): void | Promise<void>;
  /** The project's id before the folder moves, to release what holds it open. */
  identify?(dir: string): Promise<string>;
  /** Closes the idle assistant sessions started in the folder; false while one is working. */
  release?(projectId: string): Promise<boolean>;
  wait?(ms: number): Promise<void>;
}): Promise<void> {
  const known = operations.identify ? await operations.identify(dir).catch(() => '') : '';
  if (known && operations.release && !(await operations.release(known))) {
    throw new Error('Esperá a que termine el turno de este proyecto antes de eliminarlo.');
  }
  const wait = operations.wait ?? ((ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms)));
  let projectId = '';
  for (let attempt = 0; ; attempt++) {
    try { projectId = await operations.trash(dir); break; }
    catch (error) {
      if (error instanceof Error && NOT_A_PROJECT.test(error.message)) throw error;
      // A process that was just closed can take a moment to let go of the folder on Windows.
      if (attempt < RETRY_DELAYS_MS.length) { await wait(RETRY_DELAYS_MS[attempt]!); continue; }
      const code = (error as { code?: unknown } | null)?.code;
      throw Object.assign(new Error('No se pudo mover el proyecto a la Papelera: algún programa tiene abierto un archivo de su carpeta. Cerralo y probá de nuevo. No se borró nada.', { cause: error }), code === undefined ? {} : { code });
    }
  }
  if (!projectId) return;
  try { await operations.cleanupChats(projectId); }
  catch {
    // The folder is already in the Recycle Bin. Rejecting now would leave a
    // stale project record in the renderer and falsely report a failed trash.
    console.warn('[projects] Project moved to trash; chat cleanup could not be confirmed.');
  }
}
