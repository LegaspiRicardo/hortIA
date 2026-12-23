import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Pest } from '../models/pest.model';

@Injectable({
    providedIn: 'root'
})
export class PestService {

    private apiUrl = 'http://localhost:8080/api/plagas';

    constructor(private http: HttpClient) {}

    getPests(): Observable<Pest[]> {
        return this.http.get<Pest[]>(this.apiUrl);
    }
}