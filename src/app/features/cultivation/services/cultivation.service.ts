import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { CultivationRequest } from '../models/cultivation-request.model';
import { Cultivation, GrowthStage } from '../models/cultivation.model';

@Injectable({
    providedIn: 'root'
})
export class CultivationService {

    private apiUrl = 'http://localhost:8080/api/cultivos/usuario/4';
    private cultivationApiUrl = 'http://localhost:8080/api/cultivos';

    constructor(private http: HttpClient) {}

    getCultivations(): Observable<Cultivation[]> {

        return this.http.get<any[]>(this.apiUrl).pipe(
            map(cultivations => cultivations.map(cultivation => ({
                id: cultivation.id,
                plantId: cultivation.plantaId,
                plantName: cultivation.nombrePlanta,
                scientificName: '',
                nickname: cultivation.nombrePersonalizado || cultivation.nombrePlanta,
                image: cultivation.miniaturaPrincipal || cultivation.imagenPrincipal || '',
                place: cultivation.ubicacion || 'Maceta',
                estado: cultivation.estado || 'sembrado',
                sowingDate: cultivation.fechaSiembra,
                lastWatering: undefined,

                mainPhotoId: cultivation.fotoPrincipalId ?? null,
                mainImage: cultivation.imagenPrincipal ?? null,
                mainThumbnail: cultivation.miniaturaPrincipal ?? null
            }))
                .sort((a, b) => b.id - a.id)
            )
        );
    }

    // Actualizar etapa de crecimiento del cultivo
    updateGrowthStage(
        cultivationId: number,
        estado: GrowthStage
    ): Observable<any> {

        return this.http.put<any>(
            `${this.cultivationApiUrl}/${cultivationId}/etapa`,
            { estado }
        );
    }

    createCultivation(request: CultivationRequest): Observable<any> {
        return this.http.post<any>(
            'http://localhost:8080/api/cultivos',
            request
        );
    }

    // Seleccionar fotografía principal
    setMainPhoto(cultivationId: number, photoId: number): Observable<any> {
        return this.http.put<any>(
            `${this.cultivationApiUrl}/${cultivationId}/foto-principal/${photoId}`,
            {}
        );
    }

    // Quitar fotografía principal
    removeMainPhoto(cultivationId: number): Observable<any> {
        return this.http.delete<any>(
            `${this.cultivationApiUrl}/${cultivationId}/foto-principal`
        );
    }


    // Eliminación lógica de un cultivo
    deleteCultivation(cultivationId: number): Observable<void> {
        return this.http.delete<void>(
            `${this.cultivationApiUrl}/${cultivationId}`
        );
    }


}