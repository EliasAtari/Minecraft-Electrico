
"use strict";

import { Cable } from "../cables/Cable.js";

export class MotorRealidad {

    constructor() {
        this.iniciado = false;
        this.ticks = 0;
        this.ciclos = 0;

        this.redes = new Map();
        this.cables = new Map();
    }

    iniciar() {
        if (this.iniciado) return false;

        this.iniciado = true;
        return true;
    }

    detener() {
        this.iniciado = false;
    }

    crearCable(id, inicio, final, material, voltaje = 0) {

        if (this.cables.has(id)) {
            return null;
        }

        const cable = new Cable(
            id,
            inicio,
            final,
            material,
            voltaje
        );

        this.cables.set(id, cable);

        return cable;
    }

    obtenerCable(id) {
        return this.cables.get(id) ?? null;
    }

    eliminarCable(id) {

        const cable = this.cables.get(id);

        if (!cable) return false;

        cable.eliminar();
        this.cables.delete(id);

        return true;
    }

    actualizar(deltaTicks = 2) {

        if (!this.iniciado) return;

        if (!Number.isInteger(deltaTicks) || deltaTicks <= 0) {
            throw new Error("Delta de ticks no válido.");
        }

        this.ticks += deltaTicks;
        this.ciclos++;

        for (const cable of this.cables.values()) {
            cable.actualizar(deltaTicks);
        }
    }

    obtenerEstado() {

        return {
            iniciado: this.iniciado,
            ticks: this.ticks,
            ciclos: this.ciclos,
            cantidadRedes: this.redes.size,
            cantidadCables: this.cables.size
        };
    }
}
