import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, inject} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { PlantsService } from '../../../features/plants/services/plants.service';
import { Plant } from '../../../features/plants/models/plant.model';
import { CultivationService } from '../../../features/cultivation/services/cultivation.service';
import { CultivationRequest } from '../../../features/cultivation/models/cultivation-request.model';

@Component({
    selector: 'app-action-register-modal',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './action-register-modal.component.html'
})
export class ActionRegisterModalComponent implements OnChanges {

    @Input() open = false;

    @Output() close = new EventEmitter<void>();

    private plantsService = inject(PlantsService);

    plants: Plant[] = [];

    loadingPlants = false;
    plantLoadError = false;

    selectedPlantId: number | null = null;

    nombrePersonalizado = '';
    fechaSiembra = '';
    fechaEstimadaCosecha = '';
    estado = 'sembrado';
    ubicacion = '';
    descripcion = '';

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['open']?.currentValue) {
            this.loadPlants();
        }
    }

loadPlants(): void {
    console.log('Ejecutando petición de plantas...');

    this.loadingPlants = true;
    this.plantLoadError = false;

    this.plantsService.getPlantsFromApi().subscribe({
        next: (plants) => {
            this.plants = plants;
            this.loadingPlants = false;
            console.log('Plantas disponibles:', plants);
        },
        error: (error) => {
            console.error('Error al cargar las plantas:', error);
            this.plants = [];
            this.plantLoadError = true;
            this.loadingPlants = false;
        }
    });
}

    closeModal(): void {
        this.close.emit();
    }

    fechaActual = new Date().toLocaleDateString('en-CA');



    private cultivationService = inject(CultivationService);

    savingCultivation = false;
    cultivationSaveError = false;

    @Output() created = new EventEmitter<void>();

    saveCultivation(): void {

        if (!this.selectedPlantId || !this.fechaSiembra) {
            return;
        }

        const request: CultivationRequest = {
            usuarioId: 4,
            plantaId: this.selectedPlantId,
            nombrePersonalizado: this.nombrePersonalizado.trim() || null,
            fechaSiembra: this.fechaSiembra,
            fechaEstimadaCosecha: this.fechaEstimadaCosecha || null,
            estado: this.estado || null,
            ubicacion: this.ubicacion.trim() || null,
            descripcion: this.descripcion.trim() || null
        };

        this.savingCultivation = true;
        this.cultivationSaveError = false;

        this.cultivationService.createCultivation(request).subscribe({
            next: (response) => {
                console.log('Cultivo registrado:', response);

                this.savingCultivation = false;
                this.created.emit();
                this.closeModal();
            },
            error: (error) => {
                console.error('Error al registrar el cultivo:', error);

                this.savingCultivation = false;
                this.cultivationSaveError = true;
            }
        });
    }


}