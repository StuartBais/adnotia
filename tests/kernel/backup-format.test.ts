import { createDecipheriv, pbkdf2Sync } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  createDocument,
  envelopeOf,
  restoreBackup,
  SCHEMA_VERSION,
  unseal,
  UnsupportedEnvelopeError,
  WrongKeyError,
} from '../../src/kernel/index';

// The format, held by files that do not change. docs/10-backup-format.md is the
// specification; these are backups as people will have made them.

const DIR = resolve(import.meta.dirname, '../fixtures/backups');
const read = (file: string) => readFileSync(resolve(DIR, file), 'utf8');

const expected = JSON.parse(read('expected.json')) as {
  files: { file: string; secret: string; document: Record<string, unknown> }[];
  refused: { file: string; secret: string; why: 'changed' | 'version' }[];
};

/**
 * A second implementation, written from the specification and sharing no code
 * with the app. If the page and the app ever disagree, this one follows the page.
 */
function openFromTheSpecification(raw: string, secret: string): unknown {
  const file = JSON.parse(raw) as Record<string, string | number>;
  if (file['enc'] !== 1 || file['v'] !== 2) throw new Error('not a version 2 envelope');
  const bytes = (key: string) => Buffer.from(String(file[key]), 'base64');
  const key = pbkdf2Sync(
    Buffer.from(secret, 'utf8'),
    bytes('salt'),
    Number(file['iter']),
    32,
    'sha256',
  );
  const sealed = bytes('ct');
  const decipher = createDecipheriv('aes-256-gcm', key, bytes('iv'));
  decipher.setAAD(
    Buffer.from(
      `{"enc":1,"v":2,"kdf":"PBKDF2-SHA256","iter":${file['iter']},"salt":"${file['salt']}"}`,
      'utf8',
    ),
  );
  decipher.setAuthTag(sealed.subarray(-16));
  const plain = Buffer.concat([decipher.update(sealed.subarray(0, -16)), decipher.final()]);
  return JSON.parse(plain.toString('utf8'));
}

describe('fixed backup files', () => {
  it.each(expected.files)('$file opens to the document it was made from', async (one) => {
    const raw = read(one.file);
    expect(JSON.parse(await unseal(one.secret, envelopeOf(raw)!))).toEqual(one.document);
    expect(openFromTheSpecification(raw, one.secret)).toEqual(one.document);
  });

  it.each(expected.files)('$file restores, at the current version', async (one) => {
    const { document } = await restoreBackup(createDocument(), read(one.file), {
      passphrase: one.secret,
    });
    expect(document.schemaVersion).toBe(SCHEMA_VERSION);
    expect(document.domains.medication?.days?.['2026-09-04']).toMatchObject({
      med: 'Elvanse',
      dose: '50',
      win: 'Got out on time — näïve ☀',
    });
    expect(document.domains.medication?.questions).toHaveLength(1);
    expect(document.domains.sleep?.days).toEqual({ '2026-09-04': { bed: '23:40', wake: '07:00' } });
    expect(document.family.children['c_8f2a']?.observations?.['days']).toHaveProperty('2026-09-04');
  });

  it('uses the secret as typed, and says a wrong one is wrong', async () => {
    const two = expected.files.find((one) => one.file === 'schema-2.json')!;
    expect(two.secret).not.toBe(two.secret.trim());
    await expect(unseal(two.secret.trim(), envelopeOf(read(two.file))!)).rejects.toThrow(
      WrongKeyError,
    );
  });

  it.each(expected.refused)('$file is refused, with the right secret', async (one) => {
    const opening = unseal(one.secret, envelopeOf(read(one.file))!);
    await expect(opening).rejects.toThrow(
      one.why === 'version' ? UnsupportedEnvelopeError : WrongKeyError,
    );
    expect(() => openFromTheSpecification(read(one.file), one.secret)).toThrow();
  });

  it('reads the plain form as well', async () => {
    const { document } = await restoreBackup(createDocument(), read('plain.json'));
    expect(document.domains.medication?.days).toHaveProperty('2026-09-04');
  });
});
