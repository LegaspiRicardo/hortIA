
import {
    Component,
    Input,
    Output,
    EventEmitter,
    OnChanges,
    SimpleChanges,
    inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { PlantsService } from '../../../features/plants/services/plants.service';
import { Plant } from '../../../features/plants/models/plant.model';

import { CultivationService } from '../../../features/cultivation/services/cultivation.service';
import { CultivationRequest } from '../../../features/cultivation/models/cultivation-request.model';

import { CultivationEventService } from '../../../features/cultivation/services/cultivation-event.service';
import { PhotoEventService } from '../../../features/cultivation/services/photo-event.service';

@Component({
    selector: 'app-action-register-modal',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './action-register-modal.component.html'
})
export class ActionRegisterModalComponent implements OnChanges {

    @Input() open = false;

    @Output() close = new EventEmitter<void>();
    @Output() created = new EventEmitter<void>();

    private plantsService = inject(PlantsService);
    private cultivationService = inject(CultivationService);
    private cultivationEventService = inject(CultivationEventService);
    private photoEventService = inject(PhotoEventService);

    plants: Plant[] = [];

    loadingPlants = false;
    plantLoadError = false;

    selectedPlantId: number | null = null;

    nombrePersonalizado = '';
    fechaSiembra: string = this.getCurrentDate();
    fechaEstimadaCosecha = '';
    estado = 'sembrado';
    ubicacion = '';
    descripcion = '';

    // Fotografía inicial
    selectedPhoto: File | null = null;
    photoPreview: string | null = null;
    photoSaveError: string | null = null;

    // Estado del registro
    savingCultivation = false;
    cultivationSaveError = false;
    cultivationCreated = false;

    fechaActual = new Date().toLocaleDateString('en-CA');


private getCurrentDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}




    ngOnChanges(changes: SimpleChanges): void {
        if (changes['open']?.currentValue) {
            this.loadPlants();

            this.cultivationCreated = false;
            this.cultivationSaveError = false;
            this.photoSaveError = null;

            this.clearSelectedPhoto();
        }
    }

    loadPlants(): void {
        this.loadingPlants = true;
        this.plantLoadError = false;

        this.plantsService.getPlantsFromApi().subscribe({
            next: (plants) => {
                this.plants = plants;
                this.loadingPlants = false;
            },
            error: (error) => {
                console.error('Error al cargar las plantas:', error);
                this.plants = [];
                this.plantLoadError = true;
                this.loadingPlants = false;
            }
        });
    }

    // Seleccionar fotografía inicial
    onPhotoSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            this.photoSaveError = 'Debes seleccionar un archivo de imagen válido.';
            input.value = '';
            return;
        }

        this.photoSaveError = null;

        this.clearSelectedPhoto();

        this.selectedPhoto = file;
        this.photoPreview = URL.createObjectURL(file);
    }

    // Quitar fotografía seleccionada
    clearSelectedPhoto(): void {
        if (this.photoPreview) {
            URL.revokeObjectURL(this.photoPreview);
        }

        this.selectedPhoto = null;
        this.photoPreview = null;
    }

    closeModal(): void {
        this.clearSelectedPhoto();
        this.close.emit();
    }

    saveCultivation(): void {

        if (this.cultivationCreated) {
            this.closeModal();
            return;
        }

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
        this.photoSaveError = null;

        this.cultivationService.createCultivation(request).subscribe({

            next: (response) => {
                console.log('Cultivo registrado:', response);

                // Si no seleccionó fotografía, terminamos normalmente.
                if (!this.selectedPhoto) {
                    this.savingCultivation = false;
                    this.created.emit();
                    this.closeModal();
                    return;
                }

                // Si seleccionó una fotografía, continuamos con su registro.
                this.uploadInitialPhoto(response.id);
            },

            error: (error) => {
                console.error('Error al registrar el cultivo:', error);

                this.savingCultivation = false;
                this.cultivationSaveError = true;
            }

        });
    }

    // Registrar y subir la fotografía inicial
    private uploadInitialPhoto(cultivationId: number): void {

        this.cultivationEventService.createEvent({
            cultivoId: cultivationId,
            tipoEventoId: 4,
            titulo: 'Primer Fotografía',
            descripcion: this.descripcion.trim() || 'Fotografía inicial del cultivo'
        }).subscribe({

            next: (createdEvent) => {

                this.photoEventService.uploadPhoto(
                    createdEvent.id,
                    this.selectedPhoto!,
                    this.descripcion.trim() || 'Fotografía inicial del cultivo'
                ).subscribe({

                    next: (photo) => {

                        // Establecer automáticamente la fotografía como principal.
                        this.cultivationService.setMainPhoto(
                            cultivationId,
                            photo.id
                        ).subscribe({

                            next: () => {
                                this.savingCultivation = false;
                                this.created.emit();
                                this.closeModal();
                            },

                            error: (error) => {
                                console.error('Error al establecer la fotografía principal:', error);

                                this.handlePhotoSaveError(
                                    'El cultivo y la fotografía se guardaron, pero no se pudo establecer como principal. Puedes seleccionarla desde el detalle del cultivo.'
                                );
                            }

                        });
                    },

                    error: (error) => {
                        console.error('Error al subir la fotografía inicial:', error);

                        this.handlePhotoSaveError(
                            'El cultivo se creó, pero no se pudo subir la fotografía. Puedes agregarla después desde el detalle.'
                        );
                    }

                });
            },

            error: (error) => {
                console.error('Error al crear el evento fotográfico:', error);

                this.handlePhotoSaveError(
                    'El cultivo se creó, pero no se pudo registrar su fotografía. Puedes agregarla después desde el detalle.'
                );
            }

        });
    }

    // Evitar que el usuario vuelva a crear el mismo cultivo si falla la foto.
    private handlePhotoSaveError(message: string): void {
        this.savingCultivation = false;
        this.cultivationCreated = true;
        this.photoSaveError = message;

        // El cultivo ya existe, así que actualizamos el listado.
        this.created.emit();
    }
}
