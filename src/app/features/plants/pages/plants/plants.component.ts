
import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Subject, of } from 'rxjs';
import {
    debounceTime,
    distinctUntilChanged,
    switchMap,
    catchError
} from 'rxjs/operators';

import { BottomNavbarComponent } from '../../../../shared/components/bottom-navbar/bottom-navbar.component';
import { FloatingMenuComponent } from '../../../../shared/components/floating-menu/floating-menu.component';

import { PlantCardComponent } from '../../components/plant-card/plant-card.component';
import { PlantDetailModalComponent } from '../../components/plant-detail-modal/plant-detail-modal.component';

import { PlantsService } from '../../services/plants.service';
import { Plant } from '../../models/plant.model';

interface PlantFilters {
    nombre: string;
    categoria: string;
}

@Component({
    selector: 'app-my-plants',
    standalone: true,
    imports: [
        FormsModule,
        FloatingMenuComponent,
        BottomNavbarComponent,
        PlantCardComponent,
        PlantDetailModalComponent
    ],
    templateUrl: './plants.component.html'
})
export class PlantsComponent implements OnInit, OnDestroy {

    private service = inject(PlantsService);

    private filtersSubject = new Subject<PlantFilters>();

    plants: Plant[] = [];

    searchTerm = '';
    selectedCategory = 'todas';

    loadingPlants = false;
    plantLoadError = false;

    showModal = false;
    selectedIndex = 0;

    ngOnInit(): void {

        this.filtersSubject.pipe(
            debounceTime(300),

            distinctUntilChanged((previous, current) =>
                previous.nombre === current.nombre &&
                previous.categoria === current.categoria
            ),

            switchMap(filters => {

                this.loadingPlants = true;
                this.plantLoadError = false;

                return this.service.filterPlants(
                    filters.nombre,
                    filters.categoria
                ).pipe(
                    catchError(error => {
                        console.error('Error al filtrar plantas:', error);
                        this.plantLoadError = true;
                        return of([]);
                    })
                );
            })

        ).subscribe(plants => {

            this.plants = plants;
            this.loadingPlants = false;

        });

        // Carga inicial
        this.applyFilters();
    }

    onSearchChange(value: string): void {
        this.searchTerm = value;
        this.applyFilters();
    }

    onCategoryChange(value: string): void {
        this.selectedCategory = value;
        this.applyFilters();
    }

    private applyFilters(): void {
        this.filtersSubject.next({
            nombre: this.searchTerm,
            categoria: this.selectedCategory
        });
    }

    openPlant(index: number): void {
        this.selectedIndex = index;
        this.showModal = true;
    }

    closePlant(): void {
        this.showModal = false;
    }

    ngOnDestroy(): void {
        this.filtersSubject.complete();
    }
}
