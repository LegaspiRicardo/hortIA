
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap, of, forkJoin } from 'rxjs';

import { PhotoEvent } from '../models/photo-event.model';

@Injectable({
    providedIn: 'root'
})
export class PhotoEventService {

    private apiUrl = 'http://localhost:8080/api/fotos';

    constructor(private http: HttpClient) {}

    // Subir fotografía asociada a un evento
    uploadPhoto(
        eventId: number,
        file: File,
        description?: string
    ): Observable<PhotoEvent> {

        const formData = new FormData();

        formData.append('archivo', file);

        if (description?.trim()) {
            formData.append('descripcion', description.trim());
        }

        return this.http.post<PhotoEvent>(
            `${this.apiUrl}/evento/${eventId}`,
            formData
        );
    }

    // Consultar fotografías de un evento
    getPhotosByEvent(eventId: number): Observable<PhotoEvent[]> {

        return this.http.get<PhotoEvent[]>(
            `${this.apiUrl}/evento/${eventId}`
        );
    }

    // Eliminar fotografía
    deletePhoto(photoId: number): Observable<void> {

        return this.http.delete<void>(
            `${this.apiUrl}/${photoId}`
        );
    }



    getPhotosByCultivation(cultivationId: number): Observable<PhotoEvent[]> {

        return this.http.get<any[]>(
            `http://localhost:8080/api/eventos/cultivo/${cultivationId}`
        ).pipe(

            map(events =>
                events
                    .filter(event =>
                        event.codigoTipoEvento === 'PHOTO' ||
                        event.codigoTipoEvento === 'HARVEST'
                    )
                    .map(event => event.id)
            ),

            switchMap(eventIds => {

                if (eventIds.length === 0) {
                    return of([] as PhotoEvent[]);
                }

                return forkJoin(
                    eventIds.map(eventId =>
                        this.getPhotosByEvent(eventId)
                    )
                ).pipe(

                    map(photoGroups =>
                        photoGroups
                            .flat()
                            .sort((a, b) =>
                                new Date(b.fecha).getTime() -
                                new Date(a.fecha).getTime()
                            )
                    )

                );
            })
        );
    }


}
