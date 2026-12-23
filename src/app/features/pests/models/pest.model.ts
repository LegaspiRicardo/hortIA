export interface Pest {
    id: number;
    nombre: string;
    nombreCientifico: string | null;
    descripcion: string | null;
    imagen: string | null;
    activa: boolean;
    fechaCreacion: string | null;
}