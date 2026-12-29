import { expect, it } from 'vitest';
import { agruparComunas } from '../src/components/Dashboard/Graficas';
import { construirHistorial } from '../src/pages/ParceraFichaPage';

it('agrupa las comunas sobrantes sin perder parceras', () => {
  const comunas = Array.from({ length: 10 }, (_, i) => ({ comuna: i ? String(i) : null, total: 10 - i }));
  const filas = agruparComunas(comunas, (_, codigo) => codigo ?? undefined);
  expect(filas).toHaveLength(8);
  expect(filas[0].etiqueta).toBe('Sin comuna');
  expect(filas.at(-1)).toMatchObject({ etiqueta: 'Otras 3', total: 6 });
  expect(filas.reduce((suma, f) => suma + f.total, 0)).toBe(55);
});

it('ordena la historia y separa el cierre de una oportunidad', () => {
  const historial = construirHistorial(
    { created_at: '2026-01-01T15:00:00.000Z' },
    [{ id: '1', fecha_acompanamiento: '2026-03-05' }],
    [{ id: '1', fecha_registro: '2026-02-01', fecha_cierre: '2026-04-01' }, { id: '2', fecha_registro: '2026-03-20', fecha_cierre: null }],
  );
  expect(historial.map((e) => e.id)).toEqual(['c1', 'o2', 's1', 'o1', 'registro']);
});
