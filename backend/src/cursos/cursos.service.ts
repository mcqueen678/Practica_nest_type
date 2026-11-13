import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Curso } from './entities/curso.entity.js';
import { CreateCursoDto } from './dto/create-curso.dto.js';
import { UpdateCursoDto } from './dto/update-curso.dto.js';

@Injectable()
export class CursosService {
  constructor(
    @InjectRepository(Curso)
    private readonly cursoRepo: Repository<Curso>,
  ){}

  async create(dto: CreateCursoDto) {
    const curso = this.cursoRepo.create(dto);
    return await this.cursoRepo.save(curso);
  }

  async findAll() {
    return await this.cursoRepo.find();
  }

  async findOne(id: string) {
    const curso = await this.cursoRepo.findOneBy({id});
    if (!curso){
      throw new NotFoundException(`Curso con id ${id} no encontrado`);
    }
    return curso;
  }

  async update(id: string, updateCursoDto: UpdateCursoDto) {
    const curso = await this.cursoRepo.preload({
      id,
      ...updateCursoDto,
    });
    if (!curso) {
      throw new NotFoundException(`Curso con id ${id} no encontrado`);
    }
    return await this.cursoRepo.save(curso);
  }

  async remove(id: string) {
    const curso = await this.findOne(id);
    await this.cursoRepo.remove(curso);
    return { mensaje: 'Curso eliminado correctamente'};
  }
}
