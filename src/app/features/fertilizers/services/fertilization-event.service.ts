import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { FertilizationEventRequest } from '../models/fertilization-event-request.model';
import { FertilizationEventResponse } from '../models/fertilization-event-response.model';

@Injectable({
    providedIn: 'root'
})
export class FertilizationEventService {

    private apiUrl = 'http://localhost:8080/api/eventos/fertilizaciones';

    constructor(private http: HttpClient) {}

    createFertilizationEvent(
        request: FertilizationEventRequest
    ): Observable<FertilizationEventResponse> {

        return this.http.post<FertilizationEventResponse>(
            this.apiUrl,
            request
        );
    }
}