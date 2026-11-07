import { describe, expect, it } from 'vitest';
import { approvalNeed, approvalSummary, permissionQuestion } from '../src/host/approval-policy';
import { permissionFlags } from '../src/host/claude-cli';

describe('approval modes', () => {
  it('full access allows everything and skips Claude Code checks', () => {
    expect(approvalNeed('full', 'Bash', { command: 'rm -rf x' })).toBe('allow');
    expect(permissionFlags('full')).toEqual(['--dangerously-skip-permissions']);
  });
  it('asking modes never ask for reads, questions or Syka\'s own tools', () => {
    for (const policy of ['ask', 'autoReview', 'acceptEdits'] as const) {
      expect(approvalNeed(policy, 'Read')).toBe('allow');
      expect(approvalNeed(policy, 'mcp__syka_workspace__syka_patch_source')).toBe('allow');
    }
    expect(permissionFlags('ask')).toEqual(['--permission-mode', 'default']);
  });
  it('«Solicitar aprobación» asks before edits, commands, the web and other apps', () => {
    expect(approvalNeed('ask', 'Edit')).toBe('ask');
    expect(approvalNeed('ask', 'Bash', { command: 'ls' })).toBe('ask');
    expect(approvalNeed('ask', 'WebFetch')).toBe('ask');
    expect(approvalNeed('ask', 'mcp__blender__execute_blender_code')).toBe('ask');
  });
  it('«Aceptar ediciones» edits on its own and asks before commands', () => {
    expect(approvalNeed('acceptEdits', 'Write')).toBe('allow');
    expect(approvalNeed('acceptEdits', 'Bash', { command: 'npm test' })).toBe('ask');
  });
  it('«Aprobar por mí» only asks for risky commands and other apps', () => {
    expect(approvalNeed('autoReview', 'Bash', { command: 'npm run build' })).toBe('allow');
    expect(approvalNeed('autoReview', 'Bash', { command: 'git push origin main' })).toBe('ask');
    expect(approvalNeed('autoReview', 'PowerShell', { command: 'Remove-Item -Recurse dist' })).toBe('ask');
    expect(approvalNeed('autoReview', 'Edit')).toBe('allow');
    expect(approvalNeed('autoReview', 'mcp__blender__execute_blender_code')).toBe('ask');
  });
  it('describes the action for the card', () => {
    expect(approvalSummary('Bash', { command: 'git push' })).toBe('Bash: git push');
    expect(approvalSummary('mcp__blender__execute_blender_code', {})).toBe('blender · execute_blender_code');
  });
});

describe('Codex approval mapping', () => {
  it('keeps full access as before and scopes the asking modes to the project', async () => {
    const { codexApproval } = await import('../src/host/codex');
    expect(codexApproval('full', 'E:/p')).toEqual({ approvalPolicy: 'never', sandboxPolicy: { type: 'dangerFullAccess' } });
    expect(codexApproval('ask', 'E:/p')).toEqual({ approvalPolicy: 'untrusted', sandboxPolicy: { type: 'workspaceWrite', writableRoots: ['E:/p'], networkAccess: false } });
    expect(codexApproval('autoReview', 'E:/p').sandboxPolicy).toMatchObject({ networkAccess: true });
  });
});

describe('permission card question', () => {
  it('says what the engine wants and keeps the exact detail apart', () => {
    expect(permissionQuestion('Claude', 'Write', { file_path: 'E:/p/prueba.txt', content: 'hola' }))
      .toEqual({ header: 'Edición', question: '¿Permitir que Claude edite este archivo?', context: 'E:/p/prueba.txt' });
    expect(permissionQuestion('Codex', 'Bash', { command: 'npm test' }))
      .toEqual({ header: 'Comando', question: '¿Querés que Codex ejecute este comando?', context: 'npm test' });
    expect(permissionQuestion('OpenCode', 'mcp__github__create_issue', {}))
      .toEqual({ header: 'Herramienta', question: '¿Permitir que OpenCode use github · create_issue?' });
  });
});
