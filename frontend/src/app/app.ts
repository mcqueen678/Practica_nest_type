import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BackendInfo, Curso, Cursos } from './services/cursos';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatTableModule, MatButtonModule,
    MatInputModule, MatFormFieldModule, MatCheckboxModule, MatIconModule, MatSnackBarModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  cursos = signal<Curso[]>([]);
  columnas = ['codigo', 'titulo', 'creditos', 'activo', 'acciones'];

  busqueda = signal('');
  filtro = signal<'todos' | 'activos' | 'inactivos'>('todos');

  totalCursos = computed(() => this.cursos().length);
  activos = computed(() => this.cursos().filter(c => c.activo).length);
  inactivos = computed(() => this.cursos().filter(c => !c.activo).length);
  creditos = computed(() => this.cursos().reduce((acc, c) => acc + Number(c.creditos), 0));

  cursosFiltrados = computed(() => {
    const q = this.busqueda().toLowerCase().trim();
    return this.cursos().filter(c => {
      const matchTexto = c.titulo.toLowerCase().includes(q) || c.codigo.toLowerCase().includes(q);
      const matchEstado = this.filtro() === 'todos' || (this.filtro() === 'activos' ? c.activo : !c.activo);
      return matchTexto && matchEstado;
    });
  });

  form: Curso = { titulo: '', codigo: '', creditos: 1, activo: true };
  editId: string | null = null;

  constructor(public api: Cursos, private snack: MatSnackBar) {}

  ngOnInit(): void {
    this.cargar();
  }

  cambiarBackend(backend: BackendInfo): void {
    this.api.seleccionarBackend(backend);
    this.snack.open(`Conectado a ${backend.nombre} (Puerto ${backend.puerto})`, 'OK', { duration: 2000 });
    this.cargar();
  }

  cargar(): void {
    this.api.obtenerCursos().subscribe(data => this.cursos.set(data));
  }

  guardar(): void {
    const body: Curso = { ...this.form, creditos: Number(this.form.creditos) };
    const req$ = this.editId
      ? this.api.actualizarCursos(this.editId, { titulo: body.titulo, codigo: body.codigo, creditos: body.creditos, activo: body.activo })
      : this.api.crearCursos(body);

    req$.subscribe(() => {
      const fw = this.api.backendActual().nombre;
      this.snack.open(this.editId ? `Curso actualizado en ${fw}` : `Curso agregado en ${fw}`, 'OK', { duration: 2500 });
      this.reset();
      this.cargar();
    });
  }

  editar(curso: Curso): void {
    this.editId = curso.id || null;
    this.form = { ...curso };
  }

  eliminar(curso: Curso): void {
    if (!curso.id || !confirm(`¿Eliminar "${curso.titulo}"?`)) return;
    this.api.eliminarCurso(curso.id).subscribe(() => {
      const fw = this.api.backendActual().nombre;
      this.snack.open(`Curso eliminado en ${fw}`, 'OK', { duration: 2500 });
      this.cargar();
    });
  }

  reset(): void {
    this.editId = null;
    this.form = { titulo: '', codigo: '', creditos: 1, activo: true };
  }
}
