
export type GrowthStage =
    | 'sembrado'
    | 'crecimiento'
    | 'floracion'
    | 'fructificacion'
    | 'cosecha'
    | 'finalizado';

export interface Cultivation {

    id: number;
    plantId: number;
    plantName: string;
    scientificName: string;
    nickname: string;
    image: string;
    place: 'Maceta' | 'Jardín' | 'Invernadero' | 'Hidroponía';
    sowingDate: string;
    lastWatering?: string;
    photo?: string;
    mainPhotoId?: number | null;
    mainImage?: string | null;
    mainThumbnail?: string | null;
    estado: GrowthStage;
}
