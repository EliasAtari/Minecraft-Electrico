"use strict";

import { MotorRealidad } from "./core/MotorRealidad.js";
import { GestorRedElectrica } from "./core/GestorRedElectrica.js";
import { system, world } from "@minecraft/server";

const motorRealidad = new MotorRealidad();
const gestorRed = new GestorRedElectrica();

const CONFIG = { intervaloTicks: 2, diagnosticos: true };
const MOTOR = { iniciado: false, ticks: 0, ciclos: 0 };

function Diagnostico(mensaje) {
    if (CONFIG.diagnosticos) world.sendMessage(`[SistemaElectrico] ${mensaje}`);
}

function IniciarMotor() {
    if (MOTOR.iniciado) return;
    MOTOR.iniciado = true;
    motorRealidad.iniciar();
    gestorRed.iniciar();
    Diagnostico("Motor de realidad iniciado");
    Diagnostico("Actualización cada 2 ticks");
    system.runInterval(() => {
        MOTOR.ticks += CONFIG.intervaloTicks;
        MOTOR.ciclos++;
        motorRealidad.actualizar(CONFIG.intervaloTicks);
    }, CONFIG.intervaloTicks);
}

IniciarMotor();
