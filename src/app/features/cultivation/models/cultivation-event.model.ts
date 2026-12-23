export interface CultivationEvent {
    id: number;
    cultivoId: number;
    tipoEventoId: number;
    codigoTipoEvento: string;
    nombreTipoEvento: string;
    titulo: string;
    descripcion: string | null;
    fechaEvento: string;
    fechaCreacion: string;
}