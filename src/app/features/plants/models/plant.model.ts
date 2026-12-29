export interface Plant {
    id: number;
    name: string;
    scientificName: string;
    image:string;
    cultivated:boolean;
    harvestDays?: number | null; 
}

//Despues agregar más atributos
//sun:string;
//water:string;
//temperature:string;
//
//family:string;
//category:string;