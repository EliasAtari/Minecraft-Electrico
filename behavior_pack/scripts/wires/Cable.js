
"use strict";

// Modulo: Cable

import { FisicaCable } from "./FisicaCable.js";
import { ContactoCable } from "./ContactoCable.js";
import { ElectricidadCable } from "./ElectricidadCable.js";
import { EventosCable } from "./EventosCable.js";

export class Cable {

    constructor(id, inicio, final, material, voltaje = 0) {

        this.id = id;
        this.inicio = inicio;
        this.final = final;

        this.fisica = new FisicaCable();
        this.contacto = new ContactoCable();
        this.electricidad = new ElectricidadCable();
        this.eventos = new EventosCable();

        this.electricidad.configurar(material, voltaje);

        this.ticks = 0;
        this.activo = true;
        this.puntos = [];
    }

    actualizar(deltaTicks = 2) {

        if (!this.activo || this.eventos.caido) return;

        this.ticks += deltaTicks;

        this.eventos.actualizar(deltaTicks);

        const dx = this.final.x - this.inicio.x;
        const dy = this.final.y - this.inicio.y;
        const dz = this.final.z - this.inicio.z;

        const distancia = Math.sqrt(
            dx * dx + dy * dy + dz * dz
        );

        this.puntos = this.fisica.calcularPuntos(
            this.inicio,
            this.final,
            this.electricidad.voltaje,
            this.ticks,
            Math.max(20, Math.ceil(distancia * 4))
        );

    }

    obtenerPuntos() {
        return this.puntos;
    }

    obtenerEstado() {

        return {
            id: this.id,
            activo: this.activo,
            material: this.electricidad.material,
            voltaje: this.electricidad.voltaje,
            caido: this.eventos.caido,
            puntos: this.puntos.length
        };
    }

    eliminar() {
        this.activo = false;
        this.puntos = [];
    }
}
