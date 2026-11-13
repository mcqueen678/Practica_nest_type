import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity('curso')
export class Curso {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column('text')
    titulo: string;

    @Column('text')
    codigo:string;

    @Column('int')
    creditos: number;

    @Column('boolean', {default: true})
    activo: boolean;
}