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

@Injectable({ providedIn: 'root' })
export class StatsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/estadisticas`;

  publicacionesPorUsuario(query: StatsQuery): Observable<PublicacionesPorUsuarioStat[]> {
    return this.http.get<PublicacionesPorUsuarioStat[]>(
      `${this.apiUrl}/publicaciones-por-usuario`,
      { params: this.params(query) },
    );
  }

  comentariosPorPeriodo(query: StatsQuery): Observable<ComentariosPorPeriodoStat[]> {
    return this.http.get<ComentariosPorPeriodoStat[]>(
      `${this.apiUrl}/comentarios-por-periodo`,
      { params: this.params(query) },
    );
  }

  comentariosPorPublicacion(query: StatsQuery): Observable<ComentariosPorPublicacionStat[]> {
    return this.http.get<ComentariosPorPublicacionStat[]>(
      `${this.apiUrl}/comentarios-por-publicacion`,
      { params: this.params(query) },
    );
  }

  ingresosPorUsuario(query: StatsQuery): Observable<IngresosPorUsuarioStat[]> {
    return this.http.get<IngresosPorUsuarioStat[]>(
      `${this.apiUrl}/ingresos-por-usuario`,
      { params: this.params(query) },
    );
  }

  visitasMiPerfil(query: StatsQuery): Observable<ConteoPorFechaStat[]> {
    return this.http.get<ConteoPorFechaStat[]>(
      `${this.apiUrl}/visitas-a-mi-perfil`,
      { params: this.params(query) },
    );
  }

  meGustaPorDia(query: StatsQuery): Observable<ConteoPorFechaStat[]> {
    return this.http.get<ConteoPorFechaStat[]>(
      `${this.apiUrl}/me-gusta-por-dia`,
      { params: this.params(query) },
    );
  }

  private params(query: StatsQuery): HttpParams {
    return new HttpParams()
      .set('fechaInicio', query.fechaInicio)
      .set('fechaFin', query.fechaFin);
  }
}
