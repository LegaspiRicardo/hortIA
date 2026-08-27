import { Component, Input, Output, EventEmitter } from '@angular/core';
import {CommonModule} from '@angular/common';
import { Cultivation } from '../../models/cultivation.model';

@Component({

    selector: 'app-cultivation-modal',
    standalone: true,
    templateUrl: './cultivation-modal.component.html',
    imports: [CommonModule]

})

export class CultivationModalComponent {

    isBouncing = false;
    showToast = false;

    @Input() open = false;
    @Input() cultivation!: Cultivation | null;
    @Output() close = new EventEmitter<void>();
    closeModal() {

        this.close.emit();
    }



triggerBounce() {
    if (this.isBouncing) return; // Evita activar múltiples animaciones si hacen click muy rápido

    this.isBouncing = true;
    this.showToast = true;

    // Quita la animación después de 1 segundo (duración del ciclo de animate-bounce)
    setTimeout(() => {
      this.isBouncing = false;
    }, 3500);


    setTimeout(()=>{
        this.showToast = false;
    },2500);
  }
}