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


    createEvent(event: {cultivoId: number;
                        tipoEventoId: number;
                        titulo: string;
                        descripcion: string;
                        }): 
                    Observable<CultivationEvent> {
                        return this.http.post<CultivationEvent>(this.apiUrl, event);
                    }

}
