"use strict";

import { world, system, ItemStack } from "@minecraft/server";
import { ConvertidorDiferencial } from "../physics/ConvertidorDiferencial.js";

const ID_NODO = "electricidad:nodo_electrico";
const ID_CONVERTIDOR = "electricidad:convertidor_diferencial";
const ID_LAMPARA = "electricidad:lampara_electrica";
const DISTANCIA_MAXIMA = 20;
const VOLTIOS_POR_NIVEL_REDSTONE = 10;
const TIPOS_CABLE = new Set([
    "electricidad:cable_aluminio", "electricidad:cable_cobre",
    "electricidad:cable_oro", "electricidad:cable_plata",
    "electricidad:cable_alucobre"
]);

const puntos = new Map();
const cables = [];
const conexionesPendientes = new Map();
const estadosConvertidores = new Map();
let contadorCable = 0;

function clave(dimension, location) {
    return `${dimension.id}|${location.x},${location.y},${location.z}`;
}
function distancia(a, b) {
    const x=a.x-b.x, y=a.y-b.y, z=a.z-b.z;
    return Math.sqrt(x*x+y*y+z*z);
}
function esPunto(typeId) {
    return typeId===ID_NODO || typeId===ID_LAMPARA || typeId===ID_CONVERTIDOR;
}
function obtenerMano(jugador) {
    try {
        const inv=jugador.getComponent("minecraft:inventory");
        return inv?.container?.getItem(jugador.selectedSlotIndex);
    } catch (_) { return undefined; }
}
function consumirCable(jugador, typeId) {
    try {
        const inv=jugador.getComponent("minecraft:inventory")?.container;
        if (!inv) return false;
        const slot=jugador.selectedSlotIndex, item=inv.getItem(slot);
        if (!item || item.typeId!==typeId) return false;
        if (item.amount>1) { item.amount--; inv.setItem(slot,item); }
        else inv.setItem(slot,undefined);
        return true;
    } catch (_) { return false; }
}
function devolverCable(jugador, pendiente) {
    try { jugador.dimension.spawnItem(new ItemStack(pendiente.tipoCable,1),jugador.location); } catch (_) {}
    conexionesPendientes.delete(jugador.id);
    jugador.sendMessage("§eTe alejaste más de 20 bloques. El cable se soltó y fue devuelto.");
}

// Registra bloques eléctricos al colocarlos y los retira al romperlos.
world.afterEvents.playerPlaceBlock.subscribe(ev => {
    const bloque=ev.block;
    if (bloque && esPunto(bloque.typeId)) puntos.set(clave(bloque.dimension,bloque.location),{dimensionId:bloque.dimension.id,location:{...bloque.location},typeId:bloque.typeId});
});
world.afterEvents.playerBreakBlock.subscribe(ev => {
    const bloque=ev.block;
    if (!bloque) return;
    const k=clave(bloque.dimension,bloque.location);
    puntos.delete(k);
    for (let i=cables.length-1;i>=0;i--) if (cables[i].a===k || cables[i].b===k) cables.splice(i,1);
});

// Clic con un cable sobre dos bloques eléctricos para crear la conexión.
world.afterEvents.itemUseOn.subscribe(ev => {
    const jugador=ev.source, bloque=ev.block, item=ev.itemStack;
    if (!jugador || !bloque || !item || !TIPOS_CABLE.has(item.typeId) || !esPunto(bloque.typeId)) return;
    const k=clave(bloque.dimension,bloque.location);
    if (!puntos.has(k)) puntos.set(k,{dimensionId:bloque.dimension.id,location:{...bloque.location},typeId:bloque.typeId});
    const pendiente=conexionesPendientes.get(jugador.id);
    if (!pendiente) {
        conexionesPendientes.set(jugador.id,{tipoCable:item.typeId,a:k,posicionInicial:{...bloque.location},dimensionId:bloque.dimension.id});
        jugador.sendMessage("§aNodo inicial seleccionado. Haz clic en otro dispositivo eléctrico para conectar el cable.");
        return;
    }
    if (pendiente.dimensionId!==bloque.dimension.id || distancia(pendiente.posicionInicial,jugador.location)>DISTANCIA_MAXIMA) {
        devolverCable(jugador,pendiente); return;
    }
    if (pendiente.a===k) { jugador.sendMessage("§eSelecciona un bloque eléctrico diferente."); return; }
    if (distancia(pendiente.posicionInicial,bloque.location)>DISTANCIA_MAXIMA) {
        jugador.sendMessage("§cLa conexión supera los 20 bloques.");
        devolverCable(jugador,pendiente); return;
    }
    if (!consumirCable(jugador,pendiente.tipoCable)) { conexionesPendientes.delete(jugador.id); jugador.sendMessage("§cNo se pudo consumir el cable."); return; }
    cables.push({id:`cable_${++contadorCable}`,tipo:pendiente.tipoCable,a:pendiente.a,b:k});
    conexionesPendientes.delete(jugador.id);
    jugador.sendMessage("§aCable conectado correctamente.");
});

function leerRedstone(bloque) {
    let max=0;
    for (const [dx,dy,dz] of [[0,0,0],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]) {
        try {
            const vecino=bloque.dimension.getBlock({x:bloque.location.x+dx,y:bloque.location.y+dy,z:bloque.location.z+dz});
            const nivel=vecino?.getRedstonePower?.();
            if (typeof nivel==="number") max=Math.max(max,nivel);
        } catch (_) {}
    }
    return max;
}
function existeRuta(origen,destino) {
    const vistos=new Set([origen]), cola=[origen];
    while(cola.length) {
        const actual=cola.shift(); if(actual===destino) return true;
        for(const cable of cables) {
            const siguiente=cable.a===actual?cable.b:(cable.b===actual?cable.a:null);
            if(siguiente && !vistos.has(siguiente)){vistos.add(siguiente);cola.push(siguiente);}
        }
    }
    return false;
}
function actualizar() {
    for(const [id,p] of conexionesPendientes) {
        const jugador=world.getAllPlayers().find(x=>x.id===id);
        if(!jugador){conexionesPendientes.delete(id);continue;}
        if(jugador.dimension.id!==p.dimensionId || distancia(jugador.location,p.posicionInicial)>DISTANCIA_MAXIMA) devolverCable(jugador,p);
    }
    const convertidores=[], lamparas=[];
    for(const punto of puntos.values()) {
        let dim; try {dim=world.getDimension(punto.dimensionId);} catch(_){continue;}
        let bloque; try {bloque=dim.getBlock(punto.location);} catch(_){continue;}
        if(!bloque || bloque.typeId!==punto.typeId){puntos.delete(clave(dim,punto.location));continue;}
        if(punto.typeId===ID_CONVERTIDOR) convertidores.push(bloque);
        if(punto.typeId===ID_LAMPARA) lamparas.push(bloque);
    }
    const fuentes=[];
    for(const bloque of convertidores) {
        const nivel=leerRedstone(bloque);
        let modelo=estadosConvertidores.get(clave(bloque.dimension,bloque.location))?.modelo;
        if(!modelo) modelo=new ConvertidorDiferencial(0.9,10,VOLTIOS_POR_NIVEL_REDSTONE);
        const salida=modelo.convertir(nivel,2);
        estadosConvertidores.set(clave(bloque.dimension,bloque.location),{nivel,...salida,modelo});
        if(nivel>0) fuentes.push(clave(bloque.dimension,bloque.location));
    }
    for(const lampara of lamparas) {
        const destino=clave(lampara.dimension,lampara.location);
        const encendida=fuentes.some(origen=>existeRuta(origen,destino));
        try {
            const actual=lampara.permutation.getState("electricidad:encendida");
            if(actual!==encendida) lampara.setPermutation(lampara.permutation.withState("electricidad:encendida",encendida));
        } catch (_) {}
    }
}

export class GestorRedElectrica {
    iniciar() { if(this.iniciado)return; this.iniciado=true; system.runInterval(actualizar,2); }
    obtenerEstado() { return {puntosElectricos:puntos.size,cablesConectados:cables.length,conexionesPendientes:conexionesPendientes.size}; }
}
