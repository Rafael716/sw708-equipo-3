import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RegistrarIncidenciaUseCase } from '../dominio/registrar-incidencia.use-case';
import { ErrorDeIncidencia } from '../dominio/errores-incidencia';
import { IncidenciasApi } from './generado/api';
import type { CrearIncidenciaRequest, Incidencia } from './generado/models';
import {
  MENSAJE_ERROR_INTERNO,
  type PeticionHttp,
  aComandoRegistrarIncidencia,
  aContratoIncidencia,
  errorHttp,
  validarFormaPeticion,
} from './incidencias-v1.mapper';

/**
 * Adaptador HTTP de POST /v1/incidencias (contrato semana-10/docs/api/openapi.yaml, 1.1.0).
 *
 * Implementa la interfaz generada desde el contrato (IncidenciasApi). NestJS solo
 * existe aquí: el controlador revisa la forma de la petición, la traduce a un
 * comando, llama al caso de uso y traduce su resultado o su error al contrato.
 * El dominio no sabe que existe HTTP.
 */
@Controller('v1/incidencias')
export class IncidenciasV1Controller implements IncidenciasApi {
  private readonly logger = new Logger(IncidenciasV1Controller.name);

  constructor(
    private readonly registrarIncidencia: RegistrarIncidenciaUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard)
  async crearIncidencia(
    @Body() cuerpo: CrearIncidenciaRequest,
    // La interfaz generada tipa este parámetro con el Request de fetch; en
    // ejecución es el request de Express, que es lo que se lee aquí.
    @Req() request: Request,
  ): Promise<Incidencia> {
    const peticion = request as unknown as PeticionHttp;
    const datos = validarFormaPeticion(peticion, cuerpo);

    try {
      const creada = await this.registrarIncidencia.ejecutar(
        aComandoRegistrarIncidencia(datos, peticion),
      );
      return aContratoIncidencia(creada);
    } catch (error) {
      if (
        error instanceof ErrorDeIncidencia &&
        error.codigo !== 'ERROR_INTERNO'
      ) {
        throw errorHttp(error.codigo, error.message, error.campo);
      }
      this.logger.error(error instanceof Error ? error.message : String(error));
      throw errorHttp('ERROR_INTERNO', MENSAJE_ERROR_INTERNO);
    }
  }
}
