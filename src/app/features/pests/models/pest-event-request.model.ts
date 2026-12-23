export interface PestEventRequest {
    cultivoId: number;
    titulo: string;
    descripcion: string;
    plagaId: number;
    tratamientoAplicado: boolean;
    tratamiento: string | null;
    cantidad: number | null;
    unidad: string | null;
    notas: string | null;
}