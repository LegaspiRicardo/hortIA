import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Fertilizer } from '../models/fertilizer.model';

@Injectable({
    providedIn: 'root'
})
export class FertilizerService {

    private apiUrl = 'http://localhost:8080/api/fertilizantes';

    constructor(private http: HttpClient) {}

    getFertilizers(): Observable<Fertilizer[]> {
        return this.http.get<Fertilizer[]>(this.apiUrl);
    }
}