
"use strict";

// Modulo: ContactoCable

export class ContactoCable {

    constructor() {
        this.velocidadImpactoFuerte = 0.8;
    }

    evaluarImpacto(velocidad) {

        const rapidez = Math.abs(velocidad);

        if (rapidez >= this.velocidadImpactoFuerte) {
            return {
                tipo: "fuerte",
                rebote: false,
                danoImpacto: true
            };
        }

        return {
            tipo: "suave",
            rebote: true,
            danoImpacto: false
        };
    }

    evaluarContactoElectrico(tocaCable, tocaSuelo, estaEnAire) {

        if (!tocaCable || !tocaSuelo || estaEnAire) {
            return {
                contacto: false,
                recibeDano: false
            };
        }

        return {
            contacto: true,
            recibeDano: true
        };
    }
}
