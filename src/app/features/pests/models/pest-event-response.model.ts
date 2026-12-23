export interface PestEventResponse {
    id: number;
    eventoId: number;
    plagaId: number;
    nombrePlaga: string;
    nombreCientifico: string | null;
    tratamientoAplicado: boolean;
    tratamiento: string | null;
    cantidad: number | null;
    unidad: string | null;
    notas: string | null;
}