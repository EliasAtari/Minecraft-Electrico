"use strict";

export class ConexionCable {

    constructor() {
        this.estado = "LIBRE";

        this.nodoInicial = null;
        this.nodoFinal = null;

        this.posicionJugador = null;

        this.distanciaMaxima = 20;
        this.cableSuelto = false;
    }

    seleccionarNodo(nodo) {

        if (this.estado === "LIBRE") {

            this.nodoInicial = nodo;
            this.estado = "NODO_INICIAL_SELECCIONADO";

            return "INICIO_SELECCIONADO";
        }

        if (this.estado === "EXTENDIENDO_CABLE") {

            this.nodoFinal = nodo;
            this.estado = "NODO_FINAL_SELECCIONADO";

            return "CABLE_CONECTADO";
        }

        return "ACCION_NO_PERMITIDA";
    }

    iniciarExtension() {

        if (this.estado !== "NODO_INICIAL_SELECCIONADO") {
            return false;
        }

        this.estado = "EXTENDIENDO_CABLE";
        return true;
    }

    actualizar(posicionJugador) {

        if (this.estado !== "EXTENDIENDO_CABLE") {
            return;
        }

        this.posicionJugador = posicionJugador;

        const dx = posicionJugador.x - this.nodoInicial.x;
        const dy = posicionJugador.y - this.nodoInicial.y;
        const dz = posicionJugador.z - this.nodoInicial.z;

        const distancia = Math.sqrt(
            dx * dx + dy * dy + dz * dz
        );

        if (distancia > this.distanciaMaxima) {
            this.soltarCable();
        }
    }

    soltarCable() {

        this.estado = "CABLE_SUELTO";
        this.cableSuelto = true;

        this.nodoInicial = null;
        this.nodoFinal = null;
    }

    reiniciar() {

        this.estado = "LIBRE";

        this.nodoInicial = null;
        this.nodoFinal = null;

        this.posicionJugador = null;

        this.cableSuelto = false;
    }

    obtenerEstado() {

        return {
            estado: this.estado,
            cableSuelto: this.cableSuelto
        };
    }
}
