import { Component, OnInit, inject} from '@angular/core';
import { RouterLink, RouterLinkActive} from '@angular/router';
import { DatePipe} from '@angular/common';
import { BottomNavbarComponent} from '../../shared/components/bottom-navbar/bottom-navbar.component';
import { FloatingMenuComponent} from '../../shared/components/floating-menu/floating-menu.component';
import { WeatherService, WeatherData} from '../../shared/services/weather.service';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [
        RouterLink,
        RouterLinkActive,
        DatePipe,
        BottomNavbarComponent,
        FloatingMenuComponent
    ],
    templateUrl: './dashboard.component.html'
})


export class DashboardComponent implements OnInit {
    private weatherService = inject(WeatherService);
    // Fecha actual
    fechaActual = new Date();

    // Información meteorológica
    weather: WeatherData | null = null;

    // Estado de carga
    weatherLoading = true;

    // Error al obtener clima
    weatherError = false;

    ngOnInit(): void {
        this.loadWeather();
    }


    async loadWeather(): Promise<void> {
        this.weatherLoading = true;
        this.weatherError = false;

        try {
            this.weather = await this.weatherService.getWeather();
        } catch (error) {

            console.error(
                'No se pudo obtener el clima:',
                error
            );
            this.weatherError = true;
        } finally {
            this.weatherLoading = false;
        }
    }


    getWeatherIcon(): string {
        if (!this.weather) {return '🌤️';}
        const code = this.weather.weatherCode;
        // Despejado
        if (code === 0) {return '☀️';}
        // Principalmente despejado
        if (code === 1 || code === 2) {return '🌤️';}
        // Nublado
        if (code === 3) {return '☁️';}
        // Niebla
        if (code === 45 || code === 48) 
            {return '🌫️';}
        // Lluvia ligera / moderada
        if (code >= 51 && code <= 67) 
            {return '🌧️';}
        // Nieve
        if (code >= 71 && code <= 77) 
            {return '❄️';}
        // Lluvias fuertes / tormenta
        if (code >= 80 && code <= 82) 
            {return '🌧️';}
        // Tormenta
        if (code >= 95)
            {return '⛈️';}

        return '🌤️';
    }


    getWeatherDescription(): string {
        if (!this.weather) {return 'Consultando clima';}
        const code = this.weather.weatherCode;

        if (code === 0) {return 'Despejado';}

        if (code === 1 || code === 2) {return 'Parcialmente nublado';}

        if (code === 3) {return 'Nublado';}

        if (code === 45 || code === 48) {return 'Niebla';}

        if (code >= 51 && code <= 67) {return 'Lluvia';}

        if (code >= 71 && code <= 77) {return 'Nieve';}

        if (code >= 80 && code <= 82) {return 'Lluvias fuertes';}

        if (code >= 95) {return 'Tormenta';}

        return 'Condición variable';

    }

}