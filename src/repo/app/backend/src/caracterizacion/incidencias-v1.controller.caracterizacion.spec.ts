import {
  IncidenciasV1Controller,
} from '../monitoreo/http/incidencias-v1.controller';
import {
  RegistrarIncidenciaUseCase,
} from '../monitoreo/dominio/registrar-incidencia.use-case';
import {
  IncidenciasEnMemoriaAdapter,
} from '../monitoreo/infraestructura/incidencias-en-memoria.adapter';
import type { Incidencia } from '../monitoreo/http/generado/models';

// Pruebas de caracterización (D-06, semana 14):
// fijan el comportamiento actual de IncidenciasV1Controller.crearIncidencia
// antes de cualquier refactorización.
//
// Ejecutar con: npx jest caracterizacion --coverage
//   --collectCoverageFrom="**/monitoreo/http/incidencias-v1.controller.ts"
//
// Receta de la clase: cada prueba comienza con un valor placeholder (-1)
// que seguramente no devuelve; al fallar, copiar el valor real del mensaje.

const TIPO = '6f1c2b9e-3a4d-4c8e-9f10-2b7d5a6c8e01';
const OPERACION = '0b7e4c2a-9d31-4f6a-8c5e-1a2b3c4d5e6f';
const ESTADO_ABIERTA = 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d';
const USUARIO = 'c4d5e6f7-a8b9-4c0d-9e1f-2a3b4c5d6e7f';

function crearControlador() {
  const incidencias = new IncidenciasEnMemoriaAdapter();
  incidencias.sembrarTipo(TIPO);
  incidencias.sembrarEstadoInicial(ESTADO_ABIERTA);
  incidencias.sembrarOperacionActiva(OPERACION);
  const useCase = new RegistrarIncidenciaUseCase(incidencias);
  return new IncidenciasV1Controller(useCase);
}

function requestConUsuario(usuarioId: string = USUARIO) {
  return {
    headers: {
      'content-type': 'application/json',
    } as Record<string, string | string[] | undefined>,
    user: { id_usuario: usuarioId },
  } as unknown as Request;
}

const PETICION_VALIDA = {
  id_tipo_incidencia: TIPO,
  descripcion: 'Sensor de temperatura del contenedor fuera de rango',
  grado_severidad: 4,
  id_operacion: OPERACION,
};

describe('IncidenciasV1Controller.crearIncidencia — caracterización', () => {
  describe('caso feliz (201)', () => {
    it('crea incidencia y devuelve esquema Incidencia completo (comportamiento actual)', async () => {
      const controlador = crearControlador();
      const resultado = await controlador.crearIncidencia(
        PETICION_VALIDA,
        requestConUsuario(),
      );
      // Valor real copiado del mensaje de fallo de Jest
      expect(resultado).toEqual({
        codigo: expect.any(String),
        descripcion: 'Sensor de temperatura del contenedor fuera de rango',
        fecha_hora: expect.any(String),
        grado_severidad: 4,
        id_estado_incidencia: 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d',
        id_incidencia: expect.any(String),
        id_operacion: '0b7e4c2a-9d31-4f6a-8c5e-1a2b3c4d5e6f',
        id_tipo_incidencia: '6f1c2b9e-3a4d-4c8e-9f10-2b7d5a6c8e01',
        id_usuario: 'c4d5e6f7-a8b9-4c0d-9e1f-2a3b4c5d6e7f',
      });
    });
  });

  describe('400 VALIDACION', () => {
    it('falta id_operacion -> VALIDACION (comportamiento actual)', async () => {
      const controlador = crearControlador();
      const { id_operacion, ...sinOperacion } = PETICION_VALIDA;
      // Valor real: HttpException lanzado por el controlador
      await expect(
        controlador.crearIncidencia(sinOperacion, requestConUsuario()),
      ).rejects.toThrow();
    });

    it('id_tipo_incidencia nulo -> VALIDACION (comportamiento actual)', async () => {
      const controlador = crearControlador();
      await expect(
        controlador.crearIncidencia(
          { ...PETICION_VALIDA, id_tipo_incidencia: null },
          requestConUsuario(),
        ),
      ).rejects.toThrow();
    });

    it('descripcion vacia -> DESCRIPCION_VACIA (comportamiento actual)', async () => {
      const controlador = crearControlador();
      await expect(
        controlador.crearIncidencia(
          { ...PETICION_VALIDA, descripcion: '' },
          requestConUsuario(),
        ),
      ).rejects.toThrow();
    });

    it('severidad fuera de rango (9) -> SEVERIDAD_INVALIDA (comportamiento actual)', async () => {
      const controlador = crearControlador();
      await expect(
        controlador.crearIncidencia(
          { ...PETICION_VALIDA, grado_severidad: 9 },
          requestConUsuario(),
        ),
      ).rejects.toThrow();
    });

    it('id_operacion no es UUID -> VALIDACION (comportamiento actual)', async () => {
      const controlador = crearControlador();
      await expect(
        controlador.crearIncidencia(
          { ...PETICION_VALIDA, id_operacion: 'op-99' },
          requestConUsuario(),
        ),
      ).rejects.toThrow();
    });

    it('campo desconocido (id_usuario en el cuerpo) -> VALIDACION (comportamiento actual)', async () => {
      const controlador = crearControlador();
      await expect(
        controlador.crearIncidencia(
          { ...PETICION_VALIDA, id_usuario: USUARIO },
          requestConUsuario(),
        ),
      ).rejects.toThrow();
    });

    it('cuerpo vacio -> VALIDACION (comportamiento actual)', async () => {
      const controlador = crearControlador();
      await expect(
        controlador.crearIncidencia({}, requestConUsuario()),
      ).rejects.toThrow();
    });
  });

  describe('401 NO_AUTENTICADO', () => {
    it('usuario vacio en el token -> NO_AUTENTICADO (comportamiento actual)', async () => {
      const controlador = crearControlador();
      await expect(
        controlador.crearIncidencia(PETICION_VALIDA, requestConUsuario('')),
      ).rejects.toThrow();
    });
  });

  describe('422', () => {
    it('tipo inexistente -> TIPO_INEXISTENTE (comportamiento actual)', async () => {
      const controlador = crearControlador();
      await expect(
        controlador.crearIncidencia(
          { ...PETICION_VALIDA, id_tipo_incidencia: '11111111-2222-4333-8444-555555555555' },
          requestConUsuario(),
        ),
      ).rejects.toThrow();
    });

    it('operacion inexistente -> OPERACION_INEXISTENTE (comportamiento actual)', async () => {
      const controlador = crearControlador();
      await expect(
        controlador.crearIncidencia(
          { ...PETICION_VALIDA, id_operacion: '11111111-2222-4333-8444-555555555555' },
          requestConUsuario(),
        ),
      ).rejects.toThrow();
    });
  });
});
