import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Cultivation } from '../models/cultivation.model';
import { CultivationRequest } from '../models/cultivation-request.model';

@Injectable({
    providedIn: 'root'
})
export class CultivationService {

    private apiUrl = 'http://localhost:8080/api/cultivos/usuario/4';

    constructor(private http: HttpClient) {}

    getCultivations(): Observable<Cultivation[]> {

        return this.http.get<any[]>(this.apiUrl).pipe(
            map(cultivations => cultivations.map(cultivation => ({
                id: cultivation.id,
                plantId: cultivation.plantaId,
                plantName: cultivation.nombrePlanta,
                scientificName: '',
                nickname: cultivation.nombrePersonalizado || cultivation.nombrePlanta,
                image: '',
                place: cultivation.ubicacion || 'Maceta',
                sowingDate: cultivation.fechaSiembra,
                lastWatering: undefined
            }))
                //Ordena los cultivos del nuevo al viejo de forma descendente
                .sort((a, b) => b.id - a.id)
            )
        );
    }


    createCultivation(request: CultivationRequest): Observable<any>{
        return this.http.post<any>(
            'http://localhost:8080/api/cultivos',
            request
        );
    }




}