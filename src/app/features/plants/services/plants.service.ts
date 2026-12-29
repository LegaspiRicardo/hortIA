import { Injectable } from '@angular/core';
import { Plant } from '../models/plant.model';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs'; 

@Injectable({
    providedIn: 'root'
})
export class PlantsService {

    constructor(private http: HttpClient) {}

    private plants: Plant[] = [

        {
            id: 1,
            name: 'Tomate',
            scientificName: 'Solanum lycoper',
            image: '/plantas/tomate.jpg',
            cultivated: true
        },

        {
            id: 2,
            name: 'Lechuga',
            scientificName: 'Lactuca sativa',
            image: '/plantas/lechuga.jpg',
            cultivated: true
        },

        {
            id: 3,
            name: 'Zanahoria',
            scientificName: 'Daucus carota',
            image: '/plantas/zanahoria.jpg',
                        cultivated: true
        },

        {
            id: 4,
            name: 'Chile',
            scientificName: 'Capsicum annuum',
            image: '/plantas/chile.jpg',
                        cultivated: true
        },

        {
            id: 5,
            name: 'Pepino',
            scientificName: 'Cucumis sativus',
            image: '/plantas/pepino.jpg',
                        cultivated: false
        },

        {
            id: 6,
            name: 'Espinaca',
            scientificName: 'Spinacia oleracea',
            image: '/plantas/espinaca.jpg',
                        cultivated: true
        },

        {
            id: 7,
            name: 'Fresa',
            scientificName: 'Fragaria',
            image: '/plantas/fresa.jpg',
                        cultivated: true
        },

        {
            id: 8,
            name: 'Papa',
            scientificName: 'Solanum tuberosum',
            image: '/plantas/papa.jpg',
             cultivated: false
        },

        {
            id: 9,
            name: 'Cebolla',
            scientificName: 'Allium cepa',
            image: '/plantas/cebolla.jpg',
             cultivated: true
        }

    ];

    getPlants() {

        return this.plants;

    }

    getPlantsFromApi(): Observable<Plant[]>{
        return this.http.get<any[]>('http://localhost:8080/api/plantas').pipe(
            map(plants => plants.map(plant => ({
                id: plant.id,
                name: plant.nombre,
                scientificName: plant.nombreCientifico || '',
                image: plant.imagen || '',
                cultivated: false,
                harvestDays: plant.diasCosecha ?? null
            })))
        );
    }

}