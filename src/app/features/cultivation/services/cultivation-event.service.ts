
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { CultivationEvent } from '../models/cultivation-event.model';

@Injectable({
    providedIn: 'root'
})
export class CultivationEventService {

    private apiUrl = 'http://localhost:8080/api/eventos';

    constructor(private http: HttpClient) {}

    // Consultar eventos de un cultivo
    getEventsByCultivation(cultivationId: number): Observable<CultivationEvent[]> {

        return this.http.get<CultivationEvent[]>(
            `${this.apiUrl}/cultivo/${cultivationId}`
        );

    }

    // Registrar un evento
    createEvent(event: {
        cultivoId: number;
        tipoEventoId: number;
        titulo: string;
        descripcion: string;
    }): Observable<CultivationEvent> {

        return this.http.post<CultivationEvent>(this.apiUrl, event);

    }

    // Actualizar un evento
    updateEvent(id: number, event: {
        cultivoId: number;
        tipoEventoId: number;
        titulo: string;
        descripcion: string | null;
    }): Observable<CultivationEvent> {

        return this.http.put<CultivationEvent>(
            `${this.apiUrl}/${id}`,
            event
        );

    }

    // Eliminar un evento
    deleteEvent(id: number): Observable<void> {

        return this.http.delete<void>(
            `${this.apiUrl}/${id}`
        );

    }

}
