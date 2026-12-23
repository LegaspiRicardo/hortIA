export interface Fertilizer {
    id: number;
    nombre: string;
    tipo: string | null;
    descripcion: string | null;
    activo: boolean;
    fechaCreacion?: string | null;
}