import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { PASOS, aplicarExclusivos, limpiarOcultos } from '../shared/caracterizacion';
import { calcularEdad, errorDocumento } from '../shared/dominio';
import { CaracterizacionForm } from '../src/pages/CaracterizacionPage';
import { caracterizacionAPI } from '../src/services/api';

vi.mock('../src/hooks/useDatosComunes', () => ({
  useDatosComunes: () => ({ opciones: () => [{ value: 'X', label: 'Opción X' }], opcionesProfesional: () => [{ value: 'Ana', label: 'Ana' }] }),
}));

const parcera = { documento: '1090000001', nombre_completo: 'Laura Prueba', psicologo_nombre: 'Ana', tipo_documento: 'CC', fecha_nacimiento: '2001-03-12', numero_hijos: 0 };
const guardar = vi.spyOn(caracterizacionAPI, 'save');
beforeEach(() => guardar.mockReset().mockResolvedValue({}));
const enviar = () => fireEvent.click(screen.getByRole('button', { name: /Guardar Caracterización|Actualizar Caracterización/ }));

it('al guardar desde otro paso envía también lo escrito en el primero', async () => {
  const onSaved = vi.fn();
  render(<CaracterizacionForm parcera={parcera} guardada={null} onSaved={onSaved} />);
  fireEvent.change(screen.getByLabelText('Segundo nombre'), { target: { value: 'María' } });
  fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
  enviar();
  await waitFor(() => expect(onSaved).toHaveBeenCalled());
  expect(guardar.mock.calls[0]).toEqual(['1090000001', expect.objectContaining({ primer_nombre: 'Laura', segundo_nombre: 'María', fecha_nacimiento: '2001-03-12' })]);
});

it('muestra los seis pasos', () => {
  render(<CaracterizacionForm parcera={parcera} guardada={null} onSaved={() => {}} />);
  for (const { titulo } of PASOS) expect(screen.getAllByText(titulo).length).toBeGreaterThan(0);
});

it('muestra una pregunta condicional solo cuando corresponde', async () => {
  const { container } = render(<CaracterizacionForm parcera={parcera} guardada={{ profesional_encargada: 'Ana', tiene_hijos: false }} onSaved={() => {}} />);
  expect(container.querySelector('#edades_hijos')).toBeNull();
  fireEvent.click(container.querySelector('#tiene_hijos input[type=radio]'));
  await waitFor(() => expect(container.querySelector('#edades_hijos')).not.toBeNull());
});

it('no envía y salta al paso que tiene el error', async () => {
  const { container } = render(<CaracterizacionForm parcera={parcera} guardada={null} onSaved={() => {}} />);
  fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'no-es-correo' } });
  fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
  const primero = container.querySelector('#primer_nombre').closest('[hidden]');
  expect(primero).not.toBeNull();
  enviar();
  await waitFor(() => expect(container.querySelector('#primer_nombre').closest('[hidden]')).toBeNull());
  expect(guardar).not.toHaveBeenCalled();
});

it('reglas compartidas', () => {
  expect(aplicarExclusivos(['A', 'NINGUNA'], ['NINGUNA'])).toEqual(['NINGUNA']);
  expect(aplicarExclusivos(['NINGUNA', 'A'], ['NINGUNA'])).toEqual(['A']);
  // Condiciones encadenadas: tener emprendimiento oculta el interés en emprender y sus campos
  expect(limpiarOcultos({ tiene_emprendimiento: true, quiere_emprender: true, campos_interes_emprendimiento: ['A'] }))
    .toMatchObject({ quiere_emprender: null, campos_interes_emprendimiento: [] });
  expect(calcularEdad('2000-06-15', new Date(2026, 5, 14))).toBe(25);
  expect(calcularEdad('2000-06-15', new Date(2026, 5, 15))).toBe(26);
  expect(errorDocumento('CC', '1090000001')).toBeNull();
  expect(errorDocumento('CC', 'AB12')).not.toBeNull();
  expect(errorDocumento('PA', 'AB123456')).toBeNull();
});
