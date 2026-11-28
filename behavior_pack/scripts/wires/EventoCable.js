
"use strict";

// Modulo: EventosCable

export class EventosCable {

    constructor() {
        this.tiempoMinimoCaida = 6000; // 5 minutos
        this.probabilidadCaida = 0.000001;
        this.ticksColocado = 0;
        this.caido = false;
        this.rebote = 0;
    }

    actualizar(deltaTicks) {

        if (this.caido) return;

        this.ticksColocado += deltaTicks;

        if (this.ticksColocado >= this.tiempoMinimoCaida) {

            if (Math.random() < this.probabilidadCaida) {
                this.caido = true;
            }
        }
    }

    aplicarRebote(impacto) {

        if (impacto.tipo !== "suave") {
            return 0;
        }

        this.rebote = 0.2;
        return this.rebote;
    }

    obtenerEstado() {
        return {
            ticksColocado: this.ticksColocado,
            caido: this.caido,
            rebote: this.rebote
        };
    }
}
