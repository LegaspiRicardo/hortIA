export interface CultivationRequest {
    usuarioId: number;
    plantaId: number;
    nombrePersonalizado: string | null;
    fechaSiembra: string;
    fechaEstimadaCosecha: string | null;
    estado: string | null;
    ubicacion: string | null;
    descripcion: string | null;
}