import { Component, inject, OnInit } from '@angular/core';

import { BottomNavbarComponent } from '../../../../shared/components/bottom-navbar/bottom-navbar.component';
import { FloatingMenuComponent } from '../../../../shared/components/floating-menu/floating-menu.component';

import { CultivationCardComponent } from '../../components/cultivation-card/cultivation-card.component';
import { CultivationModalComponent } from '../../components/cultivation-modal/cultivation-modal.component';

import { CultivationService } from '../../services/cultivation.service';
import { Cultivation } from '../../models/cultivation.model';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-cultivation',
    standalone: true,
    imports: [
        FloatingMenuComponent,
        BottomNavbarComponent,
        CultivationCardComponent,
        CultivationModalComponent
    ],
    templateUrl: './cultivation.component.html'
})
export class CultivationComponent implements OnInit {

    private service = inject(CultivationService);
    private route = inject(ActivatedRoute);

    cultivations: Cultivation[] = [];

    loadingCultivations = false;
    cultivationError = false;

    selectedCultivation: Cultivation | null = null;

    showModal = false;

    ngOnInit(): void {
        this.loadCultivations();
    }

    loadCultivations(): void {
        this.loadingCultivations = true;
        this.cultivationError = false;

        this.service.getCultivations().subscribe({
            next: (cultivations) => {
                this.cultivations = cultivations;
                this.loadingCultivations = false;

                const cultivationId = Number(
                    this.route.snapshot.queryParamMap.get('cultivationId')
                );

                if (cultivationId) {
                    const cultivation = this.cultivations.find(
                        item => item.id === cultivationId
                    );

                    if (cultivation) {
                        this.openCultivation(cultivation);
                    }
                }

                console.log('Cultivos cargados:', cultivations);
            },
            error: (error) => {
                console.error('Error al cargar los cultivos:', error);
                this.cultivations = [];
                this.cultivationError = true;
                this.loadingCultivations = false;
            }
        });
    }

    openCultivation(cultivation: Cultivation): void {
        console.log(cultivation);

        this.selectedCultivation = cultivation;
        this.showModal = true;
    }

    closeCultivation(): void {
        this.showModal = false;
        this.selectedCultivation = null;
    }
}