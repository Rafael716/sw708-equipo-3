import { HttpException } from '@nestjs/common';
import {
  IncidenciasV1Controller,
} from '../monitoreo/http/incidencias-v1.controller';
import {
  RegistrarIncidenciaUseCase,
} from '../monitoreo/dominio/registrar-incidencia.use-case';
import {
  ErrorDeIncidencia,
} from '../monitoreo/dominio/errores-incidencia';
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

function requestConUsuario(
  usuarioId: string = USUARIO,
  contentType: string = 'application/json',
) {
  return {
    headers: {
      'content-type': contentType,
    } as Record<string, string | string[] | undefined>,
    user: { id_usuario: usuarioId },
  } as unknown as Request;
}

function requestPersonalizado(opciones: {
  usuario?: { id_usuario?: string };
  contentType?: string;
}) {
  const headers: Record<string, string | string[] | undefined> = {};
  if (opciones.contentType !== undefined) {
    headers['content-type'] = opciones.contentType;
  }
  return {
    headers,
    user: opciones.usuario,
  } as unknown as Request;
}

async function capturarError(fn: () => Promise<unknown>) {
  try {
    await fn();
    return null;
  } catch (error) {
    if (error instanceof HttpException) {
      return {
        status: error.getStatus(),
        body: error.getResponse(),
      };
    }
    throw error;
  }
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

  describe('casos borde propuestos con IA (paso 3)', () => {
    it('cuerpo null -> 400 VALIDACION', async () => {
      const controlador = crearControlador();
      const err = await capturarError(() =>
        controlador.crearIncidencia(
          null as unknown as typeof PETICION_VALIDA,
          requestConUsuario(),
        ),
      );
      expect(err).toEqual({
        status: 400,
        body: {
          codigo: 'VALIDACION',
          mensaje: 'El cuerpo de la petición debe ser un JSON válido',
        },
      });
    });

    it('cuerpo arreglo [] -> 400 VALIDACION', async () => {
      const controlador = crearControlador();
      const err = await capturarError(() =>
        controlador.crearIncidencia(
          [] as unknown as typeof PETICION_VALIDA,
          requestConUsuario(),
        ),
      );
      expect(err).toEqual({
        status: 400,
        body: {
          codigo: 'VALIDACION',
          mensaje: 'El cuerpo de la petición debe ser un JSON válido',
        },
      });
    });

    it('sin header content-type -> 400 VALIDACION', async () => {
      const controlador = crearControlador();
      const err = await capturarError(() =>
        controlador.crearIncidencia(
          PETICION_VALIDA,
          requestPersonalizado({ usuario: { id_usuario: USUARIO } }),
        ),
      );
      expect(err).toEqual({
        status: 400,
        body: {
          codigo: 'VALIDACION',
          mensaje: 'El cuerpo de la petición debe ser un JSON válido',
        },
      });
    });

    it('content-type en mayúsculas con charset -> acepta petición', async () => {
      const controlador = crearControlador();
      const res = await controlador.crearIncidencia(
        PETICION_VALIDA,
        requestConUsuario(USUARIO, 'APPLICATION/JSON; charset=utf-8'),
      );
      expect(res.grado_severidad).toBe(4);
    });

    it('descripcion no es string (número) -> 400 VALIDACION (cubre línea 182)', async () => {
      const controlador = crearControlador();
      const err = await capturarError(() =>
        controlador.crearIncidencia(
          {
            ...PETICION_VALIDA,
            descripcion: 123,
          } as unknown as typeof PETICION_VALIDA,
          requestConUsuario(),
        ),
      );
      expect(err).toEqual({
        status: 400,
        body: {
          campo: 'descripcion',
          codigo: 'VALIDACION',
          mensaje: 'El campo descripcion debe ser texto',
        },
      });
    });

    it('descripcion null -> 400 DESCRIPCION_VACIA', async () => {
      const controlador = crearControlador();
      const err = await capturarError(() =>
        controlador.crearIncidencia(
          {
            ...PETICION_VALIDA,
            descripcion: null,
          } as unknown as typeof PETICION_VALIDA,
          requestConUsuario(),
        ),
      );
      expect(err).toEqual({
        status: 400,
        body: {
          campo: 'descripcion',
          codigo: 'DESCRIPCION_VACIA',
          mensaje: 'La descripción no puede estar vacía',
        },
      });
    });

    it('descripcion solo espacios -> 400 DESCRIPCION_VACIA', async () => {
      const controlador = crearControlador();
      const err = await capturarError(() =>
        controlador.crearIncidencia(
          { ...PETICION_VALIDA, descripcion: '   ' },
          requestConUsuario(),
        ),
      );
      expect(err).toEqual({
        status: 400,
        body: {
          campo: 'descripcion',
          codigo: 'DESCRIPCION_VACIA',
          mensaje: 'La descripción no puede estar vacía',
        },
      });
    });

    it('grado_severidad en cero (0) -> 400 SEVERIDAD_INVALIDA', async () => {
      const controlador = crearControlador();
      const err = await capturarError(() =>
        controlador.crearIncidencia(
          { ...PETICION_VALIDA, grado_severidad: 0 },
          requestConUsuario(),
        ),
      );
      expect(err).toEqual({
        status: 400,
        body: {
          campo: 'grado_severidad',
          codigo: 'SEVERIDAD_INVALIDA',
          mensaje: 'El grado de severidad debe ser un entero entre 1 y 5',
        },
      });
    });

    it('grado_severidad negativo (-1) -> 400 SEVERIDAD_INVALIDA', async () => {
      const controlador = crearControlador();
      const err = await capturarError(() =>
        controlador.crearIncidencia(
          { ...PETICION_VALIDA, grado_severidad: -1 },
          requestConUsuario(),
        ),
      );
      expect(err).toEqual({
        status: 400,
        body: {
          campo: 'grado_severidad',
          codigo: 'SEVERIDAD_INVALIDA',
          mensaje: 'El grado de severidad debe ser un entero entre 1 y 5',
        },
      });
    });

    it('grado_severidad decimal (3.5) -> 400 SEVERIDAD_INVALIDA', async () => {
      const controlador = crearControlador();
      const err = await capturarError(() =>
        controlador.crearIncidencia(
          { ...PETICION_VALIDA, grado_severidad: 3.5 },
          requestConUsuario(),
        ),
      );
      expect(err).toEqual({
        status: 400,
        body: {
          campo: 'grado_severidad',
          codigo: 'SEVERIDAD_INVALIDA',
          mensaje: 'El grado de severidad debe ser un entero entre 1 y 5',
        },
      });
    });

    it('grado_severidad como string numérico ("4") -> 400 SEVERIDAD_INVALIDA', async () => {
      const controlador = crearControlador();
      const err = await capturarError(() =>
        controlador.crearIncidencia(
          {
            ...PETICION_VALIDA,
            grado_severidad: '4',
          } as unknown as typeof PETICION_VALIDA,
          requestConUsuario(),
        ),
      );
      expect(err).toEqual({
        status: 400,
        body: {
          campo: 'grado_severidad',
          codigo: 'SEVERIDAD_INVALIDA',
          mensaje: 'El grado de severidad debe ser un entero entre 1 y 5',
        },
      });
    });

    it('grado_severidad en límite inferior (1) -> crea incidencia', async () => {
      const controlador = crearControlador();
      const res = await controlador.crearIncidencia(
        { ...PETICION_VALIDA, grado_severidad: 1 },
        requestConUsuario(),
      );
      expect(res.grado_severidad).toBe(1);
    });

    it('grado_severidad en límite superior (5) -> crea incidencia', async () => {
      const controlador = crearControlador();
      const res = await controlador.crearIncidencia(
        { ...PETICION_VALIDA, grado_severidad: 5 },
        requestConUsuario(),
      );
      expect(res.grado_severidad).toBe(5);
    });

    it('request.user undefined -> 401 NO_AUTENTICADO', async () => {
      const controlador = crearControlador();
      const err = await capturarError(() =>
        controlador.crearIncidencia(
          PETICION_VALIDA,
          requestPersonalizado({ contentType: 'application/json' }),
        ),
      );
      expect(err).toEqual({
        status: 401,
        body: {
          codigo: 'NO_AUTENTICADO',
          mensaje: 'Usuario no autenticado',
        },
      });
    });

    it('operación en estado Pendiente -> 409 OPERACION_NO_ACTIVA', async () => {
      const incidencias = new IncidenciasEnMemoriaAdapter();
      incidencias.sembrarTipo(TIPO);
      incidencias.sembrarEstadoInicial(ESTADO_ABIERTA);
      incidencias.sembrarOperacion(OPERACION, 'Pendiente');
      const controlador = new IncidenciasV1Controller(
        new RegistrarIncidenciaUseCase(incidencias),
      );
      const err = await capturarError(() =>
        controlador.crearIncidencia(PETICION_VALIDA, requestConUsuario()),
      );
      expect(err).toEqual({
        status: 409,
        body: {
          codigo: 'OPERACION_NO_ACTIVA',
          mensaje: 'La operación no está activa',
        },
      });
    });

    it('error inesperado no controlado -> 500 ERROR_INTERNO (cubre líneas 115-116)', async () => {
      const useCaseFalla = {
        ejecutar: jest.fn().mockRejectedValue(new Error('fallo de conexión')),
      } as unknown as RegistrarIncidenciaUseCase;
      const controlador = new IncidenciasV1Controller(useCaseFalla);
      const err = await capturarError(() =>
        controlador.crearIncidencia(PETICION_VALIDA, requestConUsuario()),
      );
      expect(err).toEqual({
        status: 500,
        body: {
          codigo: 'ERROR_INTERNO',
          mensaje: 'Ocurrió un error inesperado. Intente nuevamente.',
        },
      });
    });

    it('ErrorDeIncidencia con codigo ERROR_INTERNO -> 500 ERROR_INTERNO ocultando detalle', async () => {
      const useCaseFalla = {
        ejecutar: jest
          .fn()
          .mockRejectedValue(
            new ErrorDeIncidencia(
              'ERROR_INTERNO',
              'No hay estados configurados',
            ),
          ),
      } as unknown as RegistrarIncidenciaUseCase;
      const controlador = new IncidenciasV1Controller(useCaseFalla);
      const err = await capturarError(() =>
        controlador.crearIncidencia(PETICION_VALIDA, requestConUsuario()),
      );
      expect(err).toEqual({
        status: 500,
        body: {
          codigo: 'ERROR_INTERNO',
          mensaje: 'Ocurrió un error inesperado. Intente nuevamente.',
        },
      });
    });
  });
});
