import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface WeatherData {

    temperature: number;

    precipitationProbability: number;

    weatherCode: number;

}

interface OpenMeteoResponse {

    current: {

        temperature_2m: number;

        weather_code: number;

    };

    daily: {

        precipitation_probability_max: number[];

    };

}

@Injectable({
    providedIn: 'root'
})
export class WeatherService {

    private http = inject(HttpClient);

    /*
     * Coordenadas de respaldo.
     *
     * Si el usuario no permite obtener su ubicación,
     * utilizaremos estas coordenadas.
     *
     * Posteriormente podemos obtenerlas del perfil
     * del usuario o permitir seleccionar una ubicación.
     */
    private readonly fallbackLocation = {

        latitude: 20.6597,

        longitude: -103.3496

    };

    async getWeather(): Promise<WeatherData> {

        const location = await this.getLocation();

        const url =
            'https://api.open-meteo.com/v1/forecast' +
            `?latitude=${location.latitude}` +
            `&longitude=${location.longitude}` +
            '&current=temperature_2m,weather_code' +
            '&daily=precipitation_probability_max' +
            '&timezone=auto';

        const response =
            await firstValueFrom(
                this.http.get<OpenMeteoResponse>(url)
            );

        return {

            temperature:
                Math.round(response.current.temperature_2m),

            precipitationProbability:
                response.daily.precipitation_probability_max[0] ?? 0,

            weatherCode:
                response.current.weather_code

        };

    }

    private getLocation(): Promise<{
        latitude: number;
        longitude: number;
    }> {

        return new Promise((resolve) => {

            if (!navigator.geolocation) {

                resolve(this.fallbackLocation);

                return;

            }

            navigator.geolocation.getCurrentPosition(

                (position) => {

                    resolve({

                        latitude: position.coords.latitude,

                        longitude: position.coords.longitude

                    });

                },

                () => {

                    resolve(this.fallbackLocation);

                },

                {

                    enableHighAccuracy: false,

                    timeout: 10000,

                    maximumAge: 300000

                }

            );

        });

    }

}