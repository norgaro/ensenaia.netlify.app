// HU-10-CA3: nombre del archivo sin tildes ni símbolos.
import { describe, expect, it } from 'vitest';
import certificado from '@content/certificado.json';
import { certificateFileName, slugifyFilePart } from './certificateFileName.ts';

describe('certificateFileName', () => {
  it('usa la plantilla de certificado.json y quita tildes', () => {
    expect(certificateFileName(certificado.nombreArchivo, 1, 'María', 'Pérez')).toBe(
      'Certificado-EnsenaIA-Nivel1-Maria-Perez.pdf',
    );
  });

  it('espacios → guion; ñ y ü sin marcas; sin apóstrofos', () => {
    expect(certificateFileName(certificado.nombreArchivo, 1, 'Ñandú', 'Peña Güemes')).toBe(
      'Certificado-EnsenaIA-Nivel1-Nandu-Pena-Guemes.pdf',
    );
    expect(certificateFileName(certificado.nombreArchivo, 2, "D'Artagnan", 'Pérez-Gómez')).toBe(
      'Certificado-EnsenaIA-Nivel2-DArtagnan-Perez-Gomez.pdf',
    );
  });

  it('el resultado solo tiene letras, números y guiones', () => {
    const name = certificateFileName(certificado.nombreArchivo, 1, 'Łukasz  Straße', "O'Brien - Æsir");
    expect(name).toMatch(/^[A-Za-z0-9-]+\.pdf$/);
    expect(name).toBe('Certificado-EnsenaIA-Nivel1-Lukasz-Strasse-OBrien-AEsir.pdf');
  });

  it('slugifyFilePart no deja guiones en los extremos', () => {
    expect(slugifyFilePart(' -Ana- ')).toBe('Ana');
  });
});
