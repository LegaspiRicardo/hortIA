
import { Component, inject, OnInit } from '@angular/core';

import { BottomNavbarComponent } from '../../../../shared/components/bottom-navbar/bottom-navbar.component';
import { FloatingMenuComponent } from '../../../../shared/components/floating-menu/floating-menu.component';

import { PlantCardComponent } from '../../components/plant-card/plant-card.component';
import { PlantDetailModalComponent } from '../../components/plant-detail-modal/plant-detail-modal.component';

import { PlantsService } from '../../services/plants.service';
import { Plant } from '../../models/plant.model';

@Component({
    selector: 'app-my-plants',
    standalone: true,
    imports: [
        FloatingMenuComponent,
        BottomNavbarComponent,
        PlantCardComponent,
        PlantDetailModalComponent
    ],
    templateUrl: './plants.component.html'
})
export class PlantsComponent implements OnInit {

    private service = inject(PlantsService);

    plants: Plant[] = [];

    showModal = false;

    selectedIndex = 0;

    ngOnInit(): void {
        this.service.getPlantsFromApi().subscribe({
            next: (plants) => {
                this.plants = plants;
            },
            error: (error) => {
                console.error('Error al cargar las plantas:', error);
            }
        });
    }

    openPlant(index: number): void {
        this.selectedIndex = index;
        this.showModal = true;
    }

    closePlant(): void {
        this.showModal = false;
    }
}
