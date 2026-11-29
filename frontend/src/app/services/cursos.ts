import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface Curso {
  id?: string;
  titulo: string;
  codigo: string;
  creditos: number;
  activo: boolean;
}

export interface BackendInfo {
  nombre: string;
  puerto: number;
  url: string;
}

@Injectable({
  providedIn: 'root'
})
export class Cursos {
  readonly backends: BackendInfo[] = [
    { nombre: 'NestJS', puerto: 3000, url: 'http://localhost:3000/cursos' },
    { nombre: 'Express.js', puerto: 3001, url: 'http://localhost:3001/cursos' },
    { nombre: 'Fastify', puerto: 3002, url: 'http://localhost:3002/cursos' },
  ];

  backendActual = signal<BackendInfo>(this.backends[0]);
  tiempoRespuestaMs = signal<number | null>(null);

  constructor(private http: HttpClient) {}

  seleccionarBackend(backend: BackendInfo): void {
    this.backendActual.set(backend);
  }

  private medir<T>(obs: Observable<T>): Observable<T> {
    const inicio = performance.now();
    return obs.pipe(
      tap(() => {
        const duracion = Math.round(performance.now() - inicio);
        this.tiempoRespuestaMs.set(duracion);
      })
    );
  }

  obtenerCursos(): Observable<Curso[]> {
    return this.medir(this.http.get<Curso[]>(this.backendActual().url));
  }

  crearCursos(curso: Curso): Observable<Curso> {
    return this.medir(this.http.post<Curso>(this.backendActual().url, curso));
  }

  actualizarCursos(id: string, curso: Partial<Curso>): Observable<Curso> {
    return this.medir(this.http.patch<Curso>(`${this.backendActual().url}/${id}`, curso));
  }

  eliminarCurso(id: string): Observable<any> {
    return this.medir(this.http.delete(`${this.backendActual().url}/${id}`));
  }
}
