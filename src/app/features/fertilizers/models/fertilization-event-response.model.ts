export interface FertilizationEventResponse {
    id: number;
    eventoId: number;
    fertilizanteId: number | null;
    nombreFertilizante: string | null;
    tipoFertilizante: string | null;
    cantidad: number | null;
    unidad: string | null;
    notas: string | null;
}