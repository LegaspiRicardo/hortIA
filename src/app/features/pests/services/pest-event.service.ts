import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { PestEventRequest } from '../models/pest-event-request.model';
import { PestEventResponse } from '../models/pest-event-response.model';

@Injectable({
    providedIn: 'root'
})
export class PestEventService {

    private apiUrl = 'http://localhost:8080/api/eventos/plagas';

    constructor(private http: HttpClient) {}

    createPestEvent(request: PestEventRequest): Observable<PestEventResponse> {
        return this.http.post<PestEventResponse>(this.apiUrl, request);
    }
}