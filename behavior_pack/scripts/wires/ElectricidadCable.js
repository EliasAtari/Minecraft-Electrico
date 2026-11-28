
"use strict";

// Modulo: ElectricidadCable

export class ElectricidadCable {

    constructor() {
        this.voltaje = 0;
        this.material = "cobre";
        this.energizado = false;
        this.aislado = true;
    }

    configurar(material, voltaje) {

        this.material = material;
        this.voltaje = Math.abs(voltaje);
        this.energizado = this.voltaje > 0;
    }

    evaluarContacto(tocaSuelo) {

        if (!this.energizado || this.aislado || !tocaSuelo) {
            return {
                arco: false,
                cortocircuito: false,
                chispas: false
            };
        }

        return {
            arco: true,
            cortocircuito: true,
            chispas: true
        };
    }

    obtenerEstado() {

        return {
            material: this.material,
            voltaje: this.voltaje,
            energizado: this.energizado,
            aislado: this.aislado
        };
    }
}
