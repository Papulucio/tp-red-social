/**
 * Archivo: core/services/stats.service.ts
 * Propósito: encapsula las llamadas HTTP a los endpoints de estadísticas del backend. (S4)
 * Miembros y comunicación:
 *  - publicacionesPorUsuario
 *  - comentariosPorPeriodo
 *  - comentariosPorPublicacion
 *  - ingresosPorUsuario
 *  - visitasMiPerfil
 *  - meGustaPorDia
 *  - params
 * Se comunica con: backend /estadisticas y con estadisticas.component.ts.
 */
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ComentariosPorPeriodoStat,
  ComentariosPorPublicacionStat,
  ConteoPorFechaStat,
  IngresosPorUsuarioStat,
  PublicacionesPorUsuarioStat,
  StatsQuery,
} from '../models/stats.model';

@Injectable({ providedIn: 'root' }) // @Injectable del servicio como singleton
// Clase del servicio de estadísticas; inyectado en estadisticas.component.ts:45.
export class StatsService { // clase del servicio de estadísticas
  private readonly http = inject(HttpClient); // cliente HTTP inyectado ((S4))
  private readonly apiUrl = `${environment.apiUrl}/estadisticas`; // url base /estadisticas; extra?do de frontend/src/environments/environment.ts:9

  // Publicaciones por usuario; disponible, no se invoca en la UI actual.
  publicacionesPorUsuario(query: StatsQuery): Observable<PublicacionesPorUsuarioStat[]> { // publicaciones por usuario (S4)
    return this.http.get<PublicacionesPorUsuarioStat[]>( // GET al endpoint
      `${this.apiUrl}/publicaciones-por-usuario`, // url del recurso
      { params: this.params(query) }, // parámetros de fecha
    ); // cierra la llamada
  } // cierra el método

  // Comentarios por período; disponible, no se invoca en la UI actual.
  comentariosPorPeriodo(query: StatsQuery): Observable<ComentariosPorPeriodoStat[]> { // comentarios por período (S4)
    return this.http.get<ComentariosPorPeriodoStat[]>( // GET al endpoint
      `${this.apiUrl}/comentarios-por-periodo`, // url del recurso
      { params: this.params(query) }, // parámetros de fecha
    ); // cierra la llamada
  } // cierra el método

  // Comentarios por publicación; disponible, no se invoca en la UI actual.
  comentariosPorPublicacion(query: StatsQuery): Observable<ComentariosPorPublicacionStat[]> { // comentarios por publicación (S4)
    return this.http.get<ComentariosPorPublicacionStat[]>( // GET al endpoint
      `${this.apiUrl}/comentarios-por-publicacion`, // url del recurso
      { params: this.params(query) }, // parámetros de fecha
    ); // cierra la llamada
  } // cierra el método

  // Ingresos por usuario; llamado desde estadisticas.component.ts:133.
  ingresosPorUsuario(query: StatsQuery): Observable<IngresosPorUsuarioStat[]> { // ingresos por usuario (S5)
    return this.http.get<IngresosPorUsuarioStat[]>( // GET al endpoint
      `${this.apiUrl}/ingresos-por-usuario`, // url del recurso
      { params: this.params(query) }, // parámetros de fecha
    ); // cierra la llamada
  } // cierra el método

  // Visitas a mi perfil; llamado desde estadisticas.component.ts:119 y :109.
  visitasMiPerfil(query: StatsQuery): Observable<ConteoPorFechaStat[]> { // visitas a mi perfil (S5)
    return this.http.get<ConteoPorFechaStat[]>( // GET al endpoint
      `${this.apiUrl}/visitas-a-mi-perfil`, // url del recurso
      { params: this.params(query) }, // parámetros de fecha
    ); // cierra la llamada
  } // cierra el método

  // Me gusta por día; llamado desde estadisticas.component.ts:135.
  meGustaPorDia(query: StatsQuery): Observable<ConteoPorFechaStat[]> { // me gusta por día (S5)
    return this.http.get<ConteoPorFechaStat[]>( // GET al endpoint
      `${this.apiUrl}/me-gusta-por-dia`, // url del recurso
      { params: this.params(query) }, // parámetros de fecha
    ); // cierra la llamada
  } // cierra el método

  // Construye los parámetros de fecha; usado por todos los métodos de este servicio. ((S4))
  private params(query: StatsQuery): HttpParams { // arma los parámetros de fecha
    return new HttpParams() // crea los parámetros HTTP
      .set('fechaInicio', query.fechaInicio) // fecha de inicio
      .set('fechaFin', query.fechaFin); // fecha de fin
  } // cierra el método
} // cierra la clase
