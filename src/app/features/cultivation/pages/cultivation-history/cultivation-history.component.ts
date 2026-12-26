import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { CultivationEventService } from '../../services/cultivation-event.service';
import { CultivationEvent } from '../../models/cultivation-event.model';

@Component({
    selector: 'app-cultivation-history',
    standalone: true,
    imports: [CommonModule],
    templateUrl: 'cultivation-history.component.html'
})
export class CultivationHistoryComponent implements OnInit {

    events: CultivationEvent[] = [];

    cultivationId!: number;

    loadingEvents = false;
    errorEvents = false;


    // Edición de eventos
    editingEventId: number | null = null;

    editTitle = '';
    editDescription = '';

    savingEvent = false;

    // Eliminación de eventos
    deletingEventId: number | null = null;


    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private cultivationEventService: CultivationEventService
    ) {}

    ngOnInit(): void {
        this.cultivationId = Number(this.route.snapshot.paramMap.get('id'));

        this.loadEvents();
    }

    loadEvents(): void {
        this.loadingEvents = true;
        this.errorEvents = false;

        this.cultivationEventService
            .getEventsByCultivation(this.cultivationId)
            .subscribe({
                next: (events) => {
                    this.events = events;
                    this.loadingEvents = false;
                },
                error: (error) => {
                    console.error('Error al cargar el historial:', error);
                    this.errorEvents = true;
                    this.loadingEvents = false;
                }
            });
    }


// Activar modo edición
editEvent(event: CultivationEvent): void {
    this.editingEventId = event.id;
    this.editTitle = event.titulo;
    this.editDescription = event.descripcion || '';
}

// Cancelar edición
cancelEdit(): void {
    this.editingEventId = null;
    this.editTitle = '';
    this.editDescription = '';
}

// Guardar cambios
saveEdit(event: CultivationEvent): void {

    if (!this.editTitle.trim()) {
        alert('El título es obligatorio.');
        return;
    }

    this.savingEvent = true;

    const request = {
        cultivoId: event.cultivoId,
        tipoEventoId: event.tipoEventoId,
        titulo: this.editTitle.trim(),
        descripcion: this.editDescription.trim()
    };

    this.cultivationEventService.updateEvent(event.id, request)
        .subscribe({
            next: () => {
                this.savingEvent = false;
                this.cancelEdit();
                this.loadEvents();
            },
            error: (error) => {
                console.error('Error al actualizar el evento:', error);
                this.savingEvent = false;
                alert('No se pudo actualizar la actividad.');
            }
        });
}

    // Eliminar evento
    deleteEvent(event: CultivationEvent): void {

        const confirmed = confirm(
            `¿Estás seguro de eliminar la actividad "${event.titulo}"?`
        );

        if (!confirmed) return;

        this.deletingEventId = event.id;

        this.cultivationEventService.deleteEvent(event.id)
            .subscribe({
                next: () => {
                    this.deletingEventId = null;
                    this.loadEvents();
                },
                error: (error) => {
                    console.error('Error al eliminar el evento:', error);
                    this.deletingEventId = null;
                    alert('No se pudo eliminar la actividad.');
                }
            });
    }


    goBack(): void {
        this.router.navigate(['/cultivation'], {
            queryParams: {
                cultivationId: this.cultivationId
            }
        });
    }
}