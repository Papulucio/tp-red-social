/**
 * Archivo: features/dashboard/estadisticas/estadisticas.component.ts
 * Propósito: muestra gráficos de estadísticas (ingresos, visitas y me gusta) por rango de fechas. (S4)
 * Miembros y comunicación:
 *  - ngOnInit
 *  - cargar
 *  - datosPorFecha
 *  - hoy
 *  - fechaHace
 * Se comunica con: estadisticas.component.html:2 (plantilla), StatsService, AuthService, NotificationService y Chart.js.
 */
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

@Component({ // decorador de componente
  selector: 'app-estadisticas', // selector app-estadisticas (S4)
  imports: [ // imports (S4)
    FormsModule, // módulo de formularios
    MatButtonModule, // módulo de botón
    MatCardModule, // módulo de tarjeta
    MatFormFieldModule, // módulo de campo de formulario
    MatIconModule, // módulo de ícono
    MatInputModule, // módulo de input
    MatProgressSpinnerModule, // módulo de spinner
    BaseChartDirective, // directiva de gráficos
  ], // cierra los imports
  templateUrl: './estadisticas.component.html', // plantilla externa (S4)
  styleUrl: './estadisticas.component.css', // estilos externos (S4)
}) // cierra el decorador
// Clase del componente de estadísticas; cargado por la ruta /dashboard/estadisticas (app.routes.ts:89).
export class EstadisticasComponent implements OnInit { // clase del componente
  // Servicio de estadísticas inyectado.
  private readonly statsService = inject(StatsService); // StatsService inyectado; extra?do de frontend/src/app/core/services/stats.service.ts:29
  // Servicio de notificaciones inyectado. (S4)
  private readonly notificacion = inject(NotificationService); // NotificationService inyectado; extra?do de frontend/src/app/core/services/notification.service.ts:15
  // Servicio de autenticación expuesto a la plantilla.
  readonly auth = inject(AuthService); // AuthService inyectado; extra?do de frontend/src/app/core/services/auth.service.ts:46 (S4)

  // Se?al de carga; usada en estadisticas.component.html:35,43.
  readonly cargando = signal(true); // señal de carga (S4)
  // Fecha de inicio (hace 30 días); usada en la plantilla.
  readonly fechaInicio = signal(this.fechaHace(30)); // señal de fecha de inicio (S4)
  // Fecha de fin (hoy); usada en la plantilla.
  readonly fechaFin = signal(this.hoy()); // señal de fecha de fin (S4)

  // Datos del gráfico de ingresos; usados en la plantilla.
  readonly ingresosData = signal<ChartData<'bar'>>({ labels: [], datasets: [] }); // señal de datos de ingresos (S5)
  // Datos del gráfico de visitas; usados en la plantilla.
  readonly visitasData = signal<ChartData<'line'>>({ labels: [], datasets: [] }); // señal de datos de visitas (S5)
  // Datos del gráfico de me gusta; usados en la plantilla.
  readonly likesData = signal<ChartData<'line'>>({ labels: [], datasets: [] }); // señal de datos de me gusta (S5)

  // Opciones del gráfico de barras de ingresos; usadas en la plantilla.
  readonly barOptions: ChartConfiguration<'bar'>['options'] = { // opciones del gráfico de barras (S5)
    responsive: true, // responsive
    maintainAspectRatio: false, // sin relación de aspecto fija
    plugins: { // configuración de plugins
      legend: { display: false }, // oculta la leyenda
      title: { display: true, text: 'Cantidad de ingresos por usuario' }, // título del gráfico
    }, // cierra los plugins
    scales: { // configuración de ejes
      x: { ticks: { autoSkip: false, maxRotation: 45 } }, // eje x
      y: { beginAtZero: true, ticks: { precision: 0 } }, // eje y desde cero
    }, // cierra los ejes
  }; // cierra las opciones

  // Opciones del gráfico de visitas; usadas en la plantilla.
  readonly visitasOptions: ChartConfiguration<'line'>['options'] = { // opciones del gráfico de visitas (S5)
    responsive: true, // responsive
    maintainAspectRatio: false, // sin relación de aspecto fija
    plugins: { // configuración de plugins
      title: { display: true, text: 'Visitas recibidas por día' }, // título del gráfico
    }, // cierra los plugins
    scales: { // configuración de ejes
      y: { beginAtZero: true, ticks: { precision: 0 } }, // eje y desde cero
    }, // cierra los ejes
  }; // cierra las opciones

  // Opciones del gráfico de me gusta; usadas en la plantilla.
  readonly likesOptions: ChartConfiguration<'line'>['options'] = { // opciones del gráfico de me gusta (S5)
    responsive: true, // responsive
    maintainAspectRatio: false, // sin relación de aspecto fija
    plugins: { // configuración de plugins
      title: { display: true, text: 'Me gusta otorgados por día' }, // título del gráfico
    }, // cierra los plugins
    scales: { // configuración de ejes
      y: { beginAtZero: true, ticks: { precision: 0 } }, // eje y desde cero
    }, // cierra los ejes
  }; // cierra las opciones

  // Inicializa el componente cargando las estadísticas.
  ngOnInit(): void { // hook de inicialización (S5)
    this.cargar(); // carga las estadísticas
  } // cierra el hook

  // Carga las estadísticas; se invoca desde ngOnInit y desde la plantilla.
  cargar(): void { // método que carga las estadísticas (S5)
    if (this.fechaInicio() > this.fechaFin()) { // si el rango de fechas es inválido
      this.notificacion.error('La fecha desde no puede ser mayor a la fecha hasta'); // muestra el error
      return; // sale del método
    } // cierra el if

    this.cargando.set(true); // activa el estado de carga
    const query = { fechaInicio: this.fechaInicio(), fechaFin: this.fechaFin() }; // arma el rango de fechas

    if (!this.auth.isAdmin()) { // si el usuario no es administrador; extra?do de frontend/src/app/core/services/auth.service.ts:68
      this.statsService.visitasMiPerfil(query).subscribe({ // pide las visitas a su propio perfil; extra?do de frontend/src/app/core/services/stats.service.ts:66
        next: (visitas) => { // al responder
          this.visitasData.set(this.datosPorFecha(visitas, 'Visitas', '#7e57c2')); // setea los datos de visitas
          this.cargando.set(false); // quita el estado de carga
        }, // cierra el next
        error: (error: unknown) => { // si hay error
          this.cargando.set(false); // quita el estado de carga
          this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
        }, // cierra el error
      }); // cierra la suscripción
      return; // sale del método
    } // cierra el if de admin

    forkJoin({ // pide ingresos, visitas y me gusta en paralelo
      ingresos: this.statsService.ingresosPorUsuario(query), // ingresos por usuario; extra?do de frontend/src/app/core/services/stats.service.ts:58
      visitas: this.statsService.visitasMiPerfil(query), // visitas al perfil; extra?do de frontend/src/app/core/services/stats.service.ts:66
      likes: this.statsService.meGustaPorDia(query), // me gusta por día; extra?do de frontend/src/app/core/services/stats.service.ts:74
    }).subscribe({ // se suscribe al conjunto
      next: ({ ingresos, visitas, likes }) => { // al responder las tres peticiones
        this.ingresosData.set({ // setea los datos de ingresos
          labels: ingresos.map((item) => item.nombreUsuario), // etiquetas con los usuarios
          datasets: [ // serie de datos
            { // abre el dataset
              label: 'Ingresos', // etiqueta de la serie
              data: ingresos.map((item) => item.cantidad), // datos de cantidad
              backgroundColor: '#5c6bc0', // color de las barras
            }, // cierra el dataset
          ], // cierra los datasets
        }); // cierra los datos
        this.visitasData.set(this.datosPorFecha(visitas, 'Visitas', '#7e57c2')); // setea los datos de visitas
        this.likesData.set(this.datosPorFecha(likes, 'Me gusta', '#26a69a')); // setea los datos de me gusta
        this.cargando.set(false); // quita el estado de carga
      }, // cierra el next
      error: (error: unknown) => { // si hay error
        this.cargando.set(false); // quita el estado de carga
        this.notificacion.error(extraerMensajeError(error)); // muestra el error; extra?do de frontend/src/app/core/utils/error-message.ts:11
      }, // cierra el error
    }); // cierra la suscripción
  } // cierra el método

  // Convierte datos de fecha en ChartData; usado en cargar. (S5)
  private datosPorFecha( // arma datos de gráfico por fecha
    datos: { fecha: string; cantidad: number }[], // recibe la lista de datos
    etiqueta: string, // etiqueta de la serie
    color: string, // color de la serie
  ): ChartData<'line'> { // cierra la firma
    return { // devuelve los datos
      labels: datos.map((item) => item.fecha), // etiquetas con las fechas
      datasets: [ // serie de datos
        { // abre el dataset
          label: etiqueta, // etiqueta
          data: datos.map((item) => item.cantidad), // datos de cantidad
          borderColor: color, // color del borde
          backgroundColor: `${color}33`, // relleno con transparencia
          fill: true, // rellena el área
          tension: 0.3, // curvatura de la línea
        }, // cierra el dataset
      ], // cierra los datasets
    }; // cierra el objeto
  } // cierra el método

  // Devuelve la fecha de hoy en formato ISO corto. (S4)
  private hoy(): string { // fecha de hoy
    return new Date().toISOString().slice(0, 10); // devuelve la fecha en ISO corto
  } // cierra el método

  // Devuelve la fecha de hace N días.
  private fechaHace(dias: number): string { // fecha de hace N días
    const d = new Date(); // crea una fecha
    d.setDate(d.getDate() - dias); // resta los días
    return d.toISOString().slice(0, 10); // devuelve la fecha en ISO corto
  } // cierra el método
} // cierra la clase
