
"use strict";

// Modulo: FisicaCable

export class FisicaCable {

    constructor() {
        this.gravedadVisual = 0.08;
        this.velocidadOndulacion = 0.04;
        this.amplitudLateral = 0.12;
    }

    calcularCurva(distancia, voltaje, posicion) {

        const distanciaSegura = Math.max(0, distancia);
        const voltajeSeguro = Math.abs(voltaje);

        const ondulacion =
            Math.min(3, distanciaSegura * 0.025 +
            voltajeSeguro * 0.000001);

        const x = posicion;
        const caida = Math.sin(x * Math.PI) * ondulacion;

        return caida;
    }

    calcularMovimientoLateral(tick, altura, despejado) {

        if (altura <= 8 || !despejado) {
            return 0;
        }

        return Math.sin(tick * this.velocidadOndulacion)
            * this.amplitudLateral;
    }

    calcularPuntos(inicio, final, voltaje, tick, cantidad = 20) {

        const puntos = [];

        const dx = final.x - inicio.x;
        const dy = final.y - inicio.y;
        const dz = final.z - inicio.z;

        const distancia = Math.sqrt(dx * dx + dy * dy + dz * dz);

        for (let i = 0; i <= cantidad; i++) {

            const t = i / cantidad;

            const ondulacion = this.calcularCurva(
                distancia,
                voltaje,
                t
            );

            const lateral = this.calcularMovimientoLateral(
                tick,
                inicio.y + dy * t,
                true
            );

            puntos.push({
                x: inicio.x + dx * t,
                y: inicio.y + dy * t - ondulacion,
                z: inicio.z + dz * t + lateral
            });
        }

        return puntos;
    }
}
