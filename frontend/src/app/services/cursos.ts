import { Injectable} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Curso {
  id?: string;
  titulo: string;
  codigo: string;
  creditos: number;
  activo: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class Cursos {
  private apiUrl = 'http://localhost:3000/cursos';

  constructor(private http: HttpClient) {}

  obtenerCursos(): Observable<Curso[]> {
    return this.http.get<Curso[]>(this.apiUrl);
  }

  crearCursos(curso : Curso): Observable<Curso> {
    return this.http.post<Curso>(this.apiUrl, curso);
  }

  actualizarCursos(id: string, curso: Partial<Curso>): Observable<Curso> {
    return this.http.patch<Curso>(`${this.apiUrl}/${id}`, curso);
  }

  eliminarCurso(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
