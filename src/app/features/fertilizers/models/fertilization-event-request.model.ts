export interface FertilizationEventRequest {
    cultivoId: number;
    titulo: string;
    descripcion: string | null;
    fertilizanteId: number | null;
    cantidad: number | null;
    unidad: string | null;
    notas: string | null;
}