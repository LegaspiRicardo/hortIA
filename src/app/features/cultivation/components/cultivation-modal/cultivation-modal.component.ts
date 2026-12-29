
import {
    Component,
    Input,
    Output,
    EventEmitter,
    OnChanges,
    SimpleChanges
} from '@angular/core';

import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Cultivation } from '../../models/cultivation.model';
import { CultivationEvent } from '../../models/cultivation-event.model';
import { CultivationEventService } from '../../services/cultivation-event.service';
import { CultivationService } from '../../services/cultivation.service';

import { PestService } from '../../../pests/services/pest.service';
import { PestEventService } from '../../../pests/services/pest-event.service';
import { Pest } from '../../../pests/models/pest.model';
import { PestEventRequest } from '../../../pests/models/pest-event-request.model';

import { Fertilizer } from '../../../fertilizers/models/fertilizer.model';
import { FertilizerService } from '../../../fertilizers/services/fertilizer.service';
import { FertilizationEventRequest } from '../../../fertilizers/models/fertilization-event-request.model';
import { FertilizationEventService } from '../../../fertilizers/services/fertilization-event.service';

import { PhotoEvent } from '../../models/photo-event.model';
import { PhotoEventService } from '../../services/photo-event.service';


@Component({
    selector: 'app-cultivation-modal',
    standalone: true,
    templateUrl: './cultivation-modal.component.html',
    imports: [CommonModule, FormsModule]
})

export class CultivationModalComponent implements OnChanges {

    // Variables del formulario
    eventTitle = '';
    eventDescription = '';
    savingEvent = false;
    eventSaveError: string | null = null;

    // Catálogo de plagas
    pests: Pest[] = [];
    loadingPests = false;
    pestLoadError = false;

    // Datos del evento de plaga
    selectedPestId: number | null = null;
    treatmentApplied = false;
    treatment = '';
    treatmentQuantity: number | null = null;
    treatmentUnit = '';
    pestNotes = '';

    // Catálogo de fertilizantes
    fertilizers: Fertilizer[] = [];
    loadingFertilizers = false;
    fertilizerLoadError = false;

    // Datos del evento de fertilización
    selectedFertilizerId: number | null = null;
    fertilizationQuantity: number | null = null;
    fertilizationUnit = '';
    fertilizationNotes = '';

    // Fotografías
    photos: PhotoEvent[] = [];
    selectedPhoto: File | null = null;
    photoPreview: string | null = null;
    uploadingPhoto = false;
    photoLoadError = false;

    // Galería de fotografías del cultivo
    selectedGalleryPhoto: PhotoEvent | null = null;
    showPhotoViewer = false;
    savingMainPhoto = false;
    mainPhotoError: string | null = null;
    galleryIndex = 0;
    galleryStartX: number | null = null;
    galleryStartY: number | null = null;

    // Eventos
    events: CultivationEvent[] = [];
    loadingEvents = false;
    errorEvents = false;
    showEventForm = false;
    selectedEventType = '';

    // Animación de riego
    isBouncing = false;
    showToast = false;


    // Eliminación de fotografías
    showDeletePhotoConfirmation = false;
    deletingPhoto = false;
    deletePhotoError: string | null = null;



    // Eliminación del cultivo
    showDeleteConfirmation = false;
    deletingCultivation = false;
    deleteCultivationError: string | null = null;

    // Inputs
    @Input() open = false;
    @Input() cultivation!: Cultivation | null;

    // Outputs
    @Output() close = new EventEmitter<void>();
    @Output() cultivationDeleted = new EventEmitter<number>();

    constructor(
        private cultivationEventService: CultivationEventService,
        private pestService: PestService,
        private pestEventService: PestEventService,
        private fertilizerService: FertilizerService,
        private fertilizationEventService: FertilizationEventService,
        private router: Router,
        private photoEventService: PhotoEventService,
        private cultivationService: CultivationService
    ) {}

    // Detectar apertura del modal o cambio de cultivo
    ngOnChanges(changes: SimpleChanges): void {

        if (
            (changes['open'] || changes['cultivation']) &&
            this.open &&
            this.cultivation?.id
        ) {
            this.showDeleteConfirmation = false;
            this.deleteCultivationError = null;
            this.deletingCultivation = false;

            this.loadEvents(this.cultivation.id);
            this.loadPhotos(this.cultivation.id);
        }
    }

    // Cerrar modal
    closeModal(): void {
        this.close.emit();
    }

    // Navegar al historial completo
    goToHistory(): void {

        if (!this.cultivation?.id) return;

        const cultivationId = this.cultivation.id;

        this.close.emit();

        this.router.navigate([
            '/cultivation',
            cultivationId,
            'history'
        ]);
    }

    // ==========================================
    // ELIMINACIÓN LÓGICA DEL CULTIVO
    // ==========================================

    deleteCultivation(): void {

        if (!this.cultivation?.id || this.deletingCultivation) {
            return;
        }

        const cultivationId = this.cultivation.id;

        this.deletingCultivation = true;
        this.deleteCultivationError = null;

        this.cultivationService.deleteCultivation(cultivationId).subscribe({

            next: () => {

                this.deletingCultivation = false;
                this.showDeleteConfirmation = false;

                // Avisar al componente padre que el cultivo fue eliminado.
                this.cultivationDeleted.emit(cultivationId);

                // Cerrar el modal.
                this.close.emit();

            },

            error: (error) => {

                console.error('Error al eliminar el cultivo:', error);

                this.deletingCultivation = false;

                this.deleteCultivationError =
                    error.error?.message ||
                    'No se pudo eliminar el cultivo. Inténtalo nuevamente.';

            }

        });
    }

    // ==========================================
    // EVENTOS
    // ==========================================

    private loadEvents(cultivationId: number): void {

        this.loadingEvents = true;
        this.errorEvents = false;

        this.cultivationEventService
            .getEventsByCultivation(cultivationId)
            .subscribe({

                next: (events) => {
                    this.events = events;
                    this.loadingEvents = false;
                },

                error: (error) => {
                    console.error('Error al cargar los eventos:', error);

                    this.events = [];
                    this.errorEvents = true;
                    this.loadingEvents = false;
                }

            });
    }

    openEventForm(eventType: string): void {

        this.selectedEventType = eventType;
        this.showEventForm = true;

        if (eventType === 'PEST') {
            this.resetPestForm();
            this.loadPests();
        }

        if (eventType === 'FERTILIZATION') {
            this.resetFertilizationForm();
            this.loadFertilizers();
        }
    }

    closeEventForm(): void {

        this.showEventForm = false;
        this.selectedEventType = '';
        this.eventSaveError = null;
    }
    saveEvent(): void {

        if (!this.cultivation?.id) {
            return;
        }

        this.eventSaveError = null;

        // Fumigación
        if (this.selectedEventType === 'PEST') {
            if (!this.eventTitle.trim()) {
                return;
            }

            this.savePestEvent();
            return;
        }

        // Fertilización
        if (this.selectedEventType === 'FERTILIZATION') {
            if (!this.eventTitle.trim()) {
                return;
            }

            this.saveFertilizationEvent();
            return;
        }

        // Fotografía: el título es opcional.
        if (this.selectedEventType === 'PHOTO') {
            this.savePhotoEvent();
            return;
        }

        // Para los demás eventos, el título sigue siendo obligatorio.
        if (!this.eventTitle.trim()) {
            return;
        }

        const eventTypeIds: Record<string, number> = {
            PEST: 2,
            FERTILIZATION: 3,
            PHOTO: 4,
            GROWING: 5,
            HARVEST: 6,
            NOTE: 7
        };

        const tipoEventoId = eventTypeIds[this.selectedEventType];

        if (!tipoEventoId) {
            return;
        }

        const cultivationId = this.cultivation.id;

        this.savingEvent = true;

        this.cultivationEventService.createEvent({
            cultivoId: cultivationId,
            tipoEventoId: tipoEventoId,
            titulo: this.eventTitle.trim(),
            descripcion: this.eventDescription.trim()
        }).subscribe({

            next: () => {

                this.savingEvent = false;
                this.eventTitle = '';
                this.eventDescription = '';

                this.closeEventForm();
                this.loadEvents(cultivationId);
            },

            error: (error) => {

                console.error('Error al guardar el evento:', error);

                this.savingEvent = false;
                this.eventSaveError = 'No se pudo guardar el evento.';
            }

        });
    }

    // ==========================================
    // PLAGAS
    // ==========================================

    resetPestForm(): void {

        this.selectedPestId = null;
        this.treatmentApplied = false;
        this.treatment = '';
        this.treatmentQuantity = null;
        this.treatmentUnit = '';
        this.pestNotes = '';
    }

    loadPests(): void {

        this.loadingPests = true;
        this.pestLoadError = false;

        this.pestService.getPests().subscribe({

            next: (pests) => {
                this.pests = pests;
                this.loadingPests = false;
            },

            error: (error) => {

                console.error('Error al cargar el catálogo de plagas:', error);

                this.pests = [];
                this.pestLoadError = true;
                this.loadingPests = false;
            }

        });
    }

    savePestEvent(): void {

        if (!this.cultivation?.id || !this.eventTitle.trim()) {
            return;
        }

        if (!this.selectedPestId) {
            this.eventSaveError = 'Debes seleccionar una plaga.';
            return;
        }

        if (this.treatmentApplied && !this.treatment.trim()) {
            this.eventSaveError = 'Debes indicar el tratamiento aplicado.';
            return;
        }

        if (
            this.treatmentApplied &&
            (
                (this.treatmentQuantity !== null && !this.treatmentUnit.trim()) ||
                (this.treatmentQuantity === null && this.treatmentUnit.trim())
            )
        ) {
            this.eventSaveError =
                'La cantidad y la unidad deben proporcionarse juntas.';
            return;
        }

        const cultivationId = this.cultivation.id;

        const request: PestEventRequest = {
            cultivoId: cultivationId,
            titulo: this.eventTitle.trim(),
            descripcion: this.eventDescription.trim(),
            plagaId: this.selectedPestId,
            tratamientoAplicado: this.treatmentApplied,
            tratamiento: this.treatmentApplied ? this.treatment.trim() : null,
            cantidad: this.treatmentApplied ? this.treatmentQuantity : null,
            unidad: this.treatmentApplied ? this.treatmentUnit.trim() : null,
            notas: this.pestNotes.trim() || null
        };

        this.savingEvent = true;
        this.eventSaveError = null;

        this.pestEventService.createPestEvent(request).subscribe({

            next: () => {

                this.savingEvent = false;
                this.resetPestForm();

                this.eventTitle = '';
                this.eventDescription = '';

                this.closeEventForm();
                this.loadEvents(cultivationId);
            },

            error: (error) => {

                console.error('Error al registrar el evento de plaga:', error);

                this.savingEvent = false;
                this.eventSaveError =
                    'No se pudo registrar el evento de plaga.';
            }

        });
    }

    // ==========================================
    // FERTILIZACIÓN
    // ==========================================

    resetFertilizationForm(): void {

        this.selectedFertilizerId = null;
        this.fertilizationQuantity = null;
        this.fertilizationUnit = '';
        this.fertilizationNotes = '';
    }

    loadFertilizers(): void {

        this.loadingFertilizers = true;
        this.fertilizerLoadError = false;

        this.fertilizerService.getFertilizers().subscribe({

            next: (fertilizers) => {
                this.fertilizers = fertilizers;
                this.loadingFertilizers = false;
            },

            error: (error) => {

                console.error('Error al cargar el catálogo de fertilizantes:', error);

                this.fertilizers = [];
                this.fertilizerLoadError = true;
                this.loadingFertilizers = false;
            }

        });
    }

    saveFertilizationEvent(): void {

        if (!this.cultivation?.id || !this.eventTitle.trim()) {
            return;
        }

        if (
            (this.fertilizationQuantity !== null && !this.fertilizationUnit.trim()) ||
            (this.fertilizationQuantity === null && this.fertilizationUnit.trim())
        ) {
            this.eventSaveError =
                'La cantidad y la unidad deben proporcionarse juntas.';
            return;
        }

        const cultivationId = this.cultivation.id;

        const request: FertilizationEventRequest = {
            cultivoId: cultivationId,
            titulo: this.eventTitle.trim(),
            descripcion: this.eventDescription.trim(),
            fertilizanteId: this.selectedFertilizerId,
            cantidad: this.fertilizationQuantity,
            unidad: this.fertilizationUnit.trim() || null,
            notas: this.fertilizationNotes.trim() || null
        };

        this.savingEvent = true;
        this.eventSaveError = null;

        this.fertilizationEventService.createFertilizationEvent(request).subscribe({

            next: () => {

                this.savingEvent = false;

                this.resetFertilizationForm();
                this.eventTitle = '';
                this.eventDescription = '';

                this.closeEventForm();
                this.loadEvents(cultivationId);
            },

            error: (error) => {

                console.error('Error al registrar el evento de fertilización:', error);

                this.savingEvent = false;
                this.eventSaveError =
                    'No se pudo registrar el evento de fertilización.';
            }

        });
    }

    // ==========================================
    // FOTOGRAFÍAS
    // ==========================================

    loadPhotos(cultivationId: number): void {

        this.photoLoadError = false;

        this.photoEventService.getPhotosByCultivation(cultivationId).subscribe({

            next: (photos) => {
                this.photos = photos;
            },

            error: (error) => {

                console.error('Error al cargar las fotografías:', error);

                this.photos = [];
                this.photoLoadError = true;
            }

        });
    }

    // Abrir fotografía ampliada
    openPhotoViewer(photo: PhotoEvent): void {

        this.galleryIndex = this.photos.findIndex(
            currentPhoto => currentPhoto.id === photo.id
        );

        if (this.galleryIndex === -1) {
            this.galleryIndex = 0;
        }

        this.selectedGalleryPhoto = this.photos[this.galleryIndex];
        this.showPhotoViewer = true;
        this.mainPhotoError = null;

        this.showDeletePhotoConfirmation = false;
        this.deletePhotoError = null;
    }

    // Cerrar fotografía ampliada/
    closePhotoViewer(): void {
        this.showPhotoViewer = false;
        this.selectedGalleryPhoto = null;
        this.galleryIndex = 0;
        this.galleryStartX = null;
        this.galleryStartY = null;

        this.showDeletePhotoConfirmation = false;
        this.deletePhotoError = null;
    }

    // Iniciar desplazamiento
    startGallerySwipe(event: PointerEvent): void {

        if (this.photos.length <= 1) return;

        if (event.pointerType === 'mouse' && event.button !== 0) {
            return;
        }

        this.galleryStartX = event.clientX;
        this.galleryStartY = event.clientY;

        const element = event.currentTarget as HTMLElement;
        element.setPointerCapture(event.pointerId);
    }

    // Finalizar desplazamiento
    endGallerySwipe(event: PointerEvent): void {

        if (this.galleryStartX === null || this.galleryStartY === null) {
            return;
        }

        const differenceX = event.clientX - this.galleryStartX;
        const differenceY = event.clientY - this.galleryStartY;

        this.galleryStartX = null;
        this.galleryStartY = null;

        if (
            Math.abs(differenceX) < 50 ||
            Math.abs(differenceX) < Math.abs(differenceY) * 1.2
        ) {
            return;
        }

        if (differenceX < 0) {
            this.nextGalleryPhoto();
        } else {
            this.previousGalleryPhoto();
        }
    }

    // Fotografía siguiente
    nextGalleryPhoto(): void {

        if (this.galleryIndex >= this.photos.length - 1) {
            return;
        }

        this.galleryIndex++;
        this.selectedGalleryPhoto = this.photos[this.galleryIndex];
        this.mainPhotoError = null;
    }

    // Fotografía anterior
    previousGalleryPhoto(): void {

        if (this.galleryIndex <= 0) {
            return;
        }

        this.galleryIndex--;
        this.selectedGalleryPhoto = this.photos[this.galleryIndex];
        this.mainPhotoError = null;
    }

    cancelGallerySwipe(): void {
        this.galleryStartX = null;
        this.galleryStartY = null;
    }

    // Establecer fotografía principal
    setMainPhoto(photo: PhotoEvent): void {

        if (!this.cultivation?.id || this.savingMainPhoto) {
            return;
        }

        this.savingMainPhoto = true;
        this.mainPhotoError = null;

        this.cultivationService
            .setMainPhoto(this.cultivation.id, photo.id)
            .subscribe({

                next: (response) => {

                    this.cultivation!.mainPhotoId = response.fotoPrincipalId;
                    this.cultivation!.mainImage = response.imagenPrincipal;
                    this.cultivation!.mainThumbnail = response.miniaturaPrincipal;

                    this.cultivation!.image =
                        response.miniaturaPrincipal ||
                        response.imagenPrincipal ||
                        '';

                    this.savingMainPhoto = false;
                    this.closePhotoViewer();
                },

                error: (error) => {

                    console.error('Error al seleccionar la fotografía principal:', error);

                    this.savingMainPhoto = false;
                    this.mainPhotoError =
                        'No se pudo establecer la fotografía principal.';
                }

            });
    }

    // Quitar fotografía principal
    removeMainPhoto(): void {

        if (!this.cultivation?.id || this.savingMainPhoto) {
            return;
        }

        this.savingMainPhoto = true;
        this.mainPhotoError = null;

        this.cultivationService
            .removeMainPhoto(this.cultivation.id)
            .subscribe({

                next: () => {

                    this.cultivation!.mainPhotoId = null;
                    this.cultivation!.mainImage = null;
                    this.cultivation!.mainThumbnail = null;
                    this.cultivation!.image = '';

                    this.savingMainPhoto = false;
                    this.closePhotoViewer();
                },

                error: (error) => {

                    console.error('Error al quitar la fotografía principal:', error);

                    this.savingMainPhoto = false;
                    this.mainPhotoError =
                        'No se pudo quitar la fotografía principal.';
                }

            });
    }



    // ELIMINAR FOTOGRAFÍA Y EVENTO
    deleteSelectedPhoto(): void {

        if (
            !this.selectedGalleryPhoto ||
            !this.cultivation?.id ||
            this.deletingPhoto
        ) {
            return;
        }

        const photo = this.selectedGalleryPhoto;
        const cultivationId = this.cultivation.id;

        this.deletingPhoto = true;
        this.deletePhotoError = null;

        this.photoEventService.deletePhoto(photo.id).subscribe({

            next: () => {

                // Comprobar si era la fotografía principal.
                const wasMainPhoto =
                    this.cultivation!.mainPhotoId === photo.id;

                if (wasMainPhoto) {

                    this.cultivation!.mainPhotoId = null;
                    this.cultivation!.mainImage = null;
                    this.cultivation!.mainThumbnail = null;
                    this.cultivation!.image = '';
                }

                // Quitar la fotografía de la galería.
                this.photos = this.photos.filter(
                    currentPhoto => currentPhoto.id !== photo.id
                );

                // Actualizar la actividad reciente.
                // El backend también eliminó el evento asociado.
                this.loadEvents(cultivationId);

                this.deletingPhoto = false;
                this.showDeletePhotoConfirmation = false;

                // Cerrar el visor.
                this.closePhotoViewer();
            },

            error: (error) => {

                console.error('Error al eliminar la fotografía:', error);

                this.deletingPhoto = false;

                this.deletePhotoError =
                    error.error?.message ||
                    'No se pudo eliminar la fotografía. Inténtalo nuevamente.';
            }

        });
    }


    // Seleccionar fotografía
    onPhotoSelected(event: Event): void {

        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            this.eventSaveError = 'Debes seleccionar una imagen válida.';
            input.value = '';
            return;
        }

        this.eventSaveError = null;
        this.selectedPhoto = file;

        if (this.photoPreview) {
            URL.revokeObjectURL(this.photoPreview);
        }

        this.photoPreview = URL.createObjectURL(file);
    }

    // Limpiar fotografía seleccionada
    clearSelectedPhoto(): void {

        if (this.photoPreview) {
            URL.revokeObjectURL(this.photoPreview);
        }

        this.selectedPhoto = null;
        this.photoPreview = null;
    }

    // Guardar evento fotográfico
    savePhotoEvent(): void {

        if (!this.cultivation?.id) {
            return;
        }

        if (!this.selectedPhoto) {
            this.eventSaveError = 'Debes seleccionar una fotografía.';
            return;
        }

        const cultivationId = this.cultivation.id;

        // Si el usuario no escribe un título, generamos uno automáticamente.
        const title = this.eventTitle.trim() ||
            `Fotografía de ${this.cultivation.nickname}`;

        this.savingEvent = true;
        this.eventSaveError = null;

        // Primero registramos el evento fotográfico.
        this.cultivationEventService.createEvent({
            cultivoId: cultivationId,
            tipoEventoId: 4,
            titulo: title,
            descripcion: this.eventDescription.trim()
        }).subscribe({

            next: (createdEvent) => {

                // Después subimos la fotografía asociada al evento.
                this.uploadingPhoto = true;

                this.photoEventService.uploadPhoto(
                    createdEvent.id,
                    this.selectedPhoto!,
                    this.eventDescription
                ).subscribe({

                    next: () => {

                        this.savingEvent = false;
                        this.uploadingPhoto = false;

                        this.eventTitle = '';
                        this.eventDescription = '';

                        this.clearSelectedPhoto();
                        this.closeEventForm();

                        this.loadEvents(cultivationId);
                        this.loadPhotos(cultivationId);
                    },

                    error: (error) => {

                        console.error('Error al subir la fotografía:', error);

                        this.savingEvent = false;
                        this.uploadingPhoto = false;

                        this.eventSaveError =
                            'El evento se registró, pero no se pudo subir la fotografía. Puedes intentarlo nuevamente.';
                    }

                });

            },

            error: (error) => {

                console.error('Error al registrar el evento fotográfico:', error);

                this.savingEvent = false;

                this.eventSaveError =
                    'No se pudo registrar el evento fotográfico.';
            }

        });
    }


    // ==========================================
    // ANIMACIÓN DE RIEGO
    // ==========================================

    triggerBounce(): void {

        if (this.isBouncing) return;

        this.isBouncing = true;
        this.showToast = true;

        setTimeout(() => {
            this.isBouncing = false;
        }, 3500);

        setTimeout(() => {
            this.showToast = false;
        }, 2500);
    }

}
