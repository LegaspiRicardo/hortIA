
import { Injectable } from '@angular/core';
import { Plant } from '../models/plant.model';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class PlantsService {

    private readonly apiUrl = 'http://localhost:8080/api/plantas';

    constructor(private http: HttpClient) {}

    private mapPlant(plant: any): Plant {
        return {
            id: plant.id,
            name: plant.nombre,
            scientificName: plant.nombreCientifico || '',
            image: plant.imagen || '',
            cultivated: false,
            harvestDays: plant.diasCosecha ?? null
        };
    }

    // Obtener todas las plantas
    getPlantsFromApi(): Observable<Plant[]> {
        return this.http.get<any[]>(this.apiUrl).pipe(
            map(plants => plants.map(plant => this.mapPlant(plant)))
        );
    }

    // Buscar plantas por nombre (autocomplete)
    searchPlants(nombre: string): Observable<Plant[]> {
        return this.http.get<any>(
            `${this.apiUrl}/filtrar-paginadas`,
            {
                params: {
                    nombre,
                    page: '0',
                    size: '10',
                    sort: 'nombre,asc'
                }
            }
        ).pipe(
            map(response =>
                (response.content || []).map((plant: any) =>
                    this.mapPlant(plant)
                )
            )
        );
    }

    // Filtrar plantas por nombre y categoría
    filterPlants(nombre: string, categoria: string): Observable<Plant[]> {

        const params: Record<string, string> = {
            page: '0',
            size: '1000',
            sort: 'nombre,asc'
        };

        if (nombre.trim()) {
            params['nombre'] = nombre.trim();
        }

        if (categoria && categoria !== 'todas') {
            params['categoria'] = categoria;
        }

        return this.http.get<any>(
            `${this.apiUrl}/filtrar-paginadas`,
            { params }
        ).pipe(
            map(response =>
                (response.content || []).map((plant: any) =>
                    this.mapPlant(plant)
                )
            )
        );
    }
}
