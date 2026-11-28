"use strict";

// Convierte una señal Redstone (0 a 15) en salida eléctrica.
// La diferencia entre potencia de entrada y salida representa pérdidas.
export class ConvertidorDiferencial {
    constructor(eficiencia = 0.9, vatiosPorNivel = 10, voltiosPorNivel = 10) {
        if (eficiencia <= 0 || eficiencia > 1) throw new Error("Eficiencia no válida.");
        this.eficiencia = eficiencia;
        this.vatiosPorNivel = vatiosPorNivel;
        this.voltiosPorNivel = voltiosPorNivel;
        this.energiaEntregada = 0;
        this.energiaPerdida = 0;
    }

    convertir(nivelRedstone, deltaTicks = 2) {
        if (!Number.isFinite(nivelRedstone) || nivelRedstone < 0 || nivelRedstone > 15) {
            throw new Error("La señal Redstone debe estar entre 0 y 15.");
        }
        if (!Number.isFinite(deltaTicks) || deltaTicks < 0) {
            throw new Error("Delta de ticks no válido.");
        }
        const potenciaEntrada = nivelRedstone * this.vatiosPorNivel;
        const potenciaSalida = potenciaEntrada * this.eficiencia;
        const potenciaPerdida = potenciaEntrada - potenciaSalida;
        const voltaje = nivelRedstone * this.voltiosPorNivel;
        const corriente = voltaje > 0 ? potenciaSalida / voltaje : 0;
        const segundos = deltaTicks / 20;
        this.energiaEntregada += potenciaSalida * segundos;
        this.energiaPerdida += potenciaPerdida * segundos;
        return {
            nivelRedstone,
            potenciaEntrada,
            potenciaSalida,
            potenciaPerdida,
            voltaje,
            corriente,
            energiaEntregada: this.energiaEntregada,
            energiaPerdida: this.energiaPerdida
        };
    }
}
