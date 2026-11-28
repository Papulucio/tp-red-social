import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { StatsService } from '../../../core/services/stats.service';
import { NotificationService } from '../../../core/services/notification.service';
import { extraerMensajeError } from '../../../core/utils/error-message';

@Component({
  selector: 'app-estadisticas',
  imports: [
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    BaseChartDirective,
  ],
  templateUrl: './estadisticas.component.html',
  styleUrl: './estadisticas.component.css',
})
export class EstadisticasComponent implements OnInit {
  private readonly statsService = inject(StatsService);
  private readonly notificacion = inject(NotificationService);
  readonly auth = inject(AuthService);

  readonly cargando = signal(true);
  readonly fechaInicio = signal(this.fechaHace(30));
  readonly fechaFin = signal(this.hoy());

  readonly ingresosData = signal<ChartData<'bar'>>({ labels: [], datasets: [] });
  readonly visitasData = signal<ChartData<'line'>>({ labels: [], datasets: [] });
  readonly likesData = signal<ChartData<'line'>>({ labels: [], datasets: [] });

  readonly barOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: true, text: 'Cantidad de ingresos por usuario' },
    },
    scales: {
      x: { ticks: { autoSkip: false, maxRotation: 45 } },
      y: { beginAtZero: true, ticks: { precision: 0 } },
    },
  };

  readonly visitasOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: { display: true, text: 'Visitas recibidas por día' },
    },
    scales: {
      y: { beginAtZero: true, ticks: { precision: 0 } },
    },
  };

  readonly likesOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: { display: true, text: 'Me gusta otorgados por día' },
    },
    scales: {
      y: { beginAtZero: true, ticks: { precision: 0 } },
    },
  };

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    if (this.fechaInicio() > this.fechaFin()) {
      this.notificacion.error('La fecha desde no puede ser mayor a la fecha hasta');
      return;
    }

    this.cargando.set(true);
    const query = { fechaInicio: this.fechaInicio(), fechaFin: this.fechaFin() };

    if (!this.auth.isAdmin()) {
      this.statsService.visitasMiPerfil(query).subscribe({
        next: (visitas) => {
          this.visitasData.set(this.datosPorFecha(visitas, 'Visitas', '#7e57c2'));
          this.cargando.set(false);
        },
        error: (error: unknown) => {
          this.cargando.set(false);
          this.notificacion.error(extraerMensajeError(error));
        },
      });
      return;
    }

    forkJoin({
      ingresos: this.statsService.ingresosPorUsuario(query),
      visitas: this.statsService.visitasMiPerfil(query),
      likes: this.statsService.meGustaPorDia(query),
    }).subscribe({
      next: ({ ingresos, visitas, likes }) => {
        this.ingresosData.set({
          labels: ingresos.map((item) => item.nombreUsuario),
          datasets: [
            {
              label: 'Ingresos',
              data: ingresos.map((item) => item.cantidad),
              backgroundColor: '#5c6bc0',
            },
          ],
        });
        this.visitasData.set(this.datosPorFecha(visitas, 'Visitas', '#7e57c2'));
        this.likesData.set(this.datosPorFecha(likes, 'Me gusta', '#26a69a'));
        this.cargando.set(false);
      },
      error: (error: unknown) => {
        this.cargando.set(false);
        this.notificacion.error(extraerMensajeError(error));
      },
    });
  }

  private datosPorFecha(
    datos: { fecha: string; cantidad: number }[],
    etiqueta: string,
    color: string,
  ): ChartData<'line'> {
    return {
      labels: datos.map((item) => item.fecha),
      datasets: [
        {
          label: etiqueta,
          data: datos.map((item) => item.cantidad),
          borderColor: color,
          backgroundColor: `${color}33`,
          fill: true,
          tension: 0.3,
        },
      ],
    };
  }

  private hoy(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private fechaHace(dias: number): string {
    const d = new Date();
    d.setDate(d.getDate() - dias);
    return d.toISOString().slice(0, 10);
  }
}
