
import PromptSync from "prompt-sync";
const prompt = PromptSync();
import * as fs from "fs"; 
import { Tarea, DatosTarea, Estado, Dificultad } from "./modelo.js";

const ARCHIVO_TAREAS = "tareas.json";

/**
 * Pide al usuario los datos para una nueva tarea o para editar una existente. (Función Impura)
 * Incluye validación simple de dificultad.
 * @returns Un objeto con los datos de la tarea.
 */
export function pedirDatosTarea(): DatosTarea {
    const titulo = prompt("Título: ");
    const descripcion = prompt("Descripción (opcional): ");
    
    // Validación de Dificultad
    let dificultadInput: string;
    let dificultad: Dificultad = Dificultad.FACIL;
    do {
        dificultadInput = prompt(`Dificultad (${Object.values(Dificultad).join("/")}, por defecto Fácil): `) || Dificultad.FACIL;
        const key = Object.keys(Dificultad).find(k => Dificultad[k as keyof typeof Dificultad] === dificultadInput);
        if (key) {
            dificultad = Dificultad[key as keyof typeof Dificultad];
            break;
        }
        console.log("Dificultad inválida. Intente de nuevo.");
    } while (true);


    const fecha = prompt("Fecha de vencimiento (YYYY-MM-DD, opcional): ") || null;
    
    return { 
        titulo, 
        descripcion, 
        dificultad, 
        fechaVencimiento: fecha 
    } as DatosTarea;
}

/**
 * Muestra una lista de tareas en la consola. (Función Impura)
 * @param lista La lista de tareas a mostrar.
 */
export function mostrarTareas(lista: ReadonlyArray<Tarea>): void {
    if (lista.length === 0) {
        console.log("No hay tareas para mostrar.");
        return;
    }

    lista.forEach((t, i) => {
        console.log(`\n--- Tarea #${i + 1} ---`);
        console.log(`ID: ${t.id}`);
        console.log(`Título: ${t.titulo}`);
        console.log(`Descripción: ${t.descripcion}`);
        console.log(`Estado: ${t.estado}`);
        console.log(`Dificultad: ${t.dificultad}`);
        console.log(`Creación: ${t.fechaCreacion ? new Date(t.fechaCreacion).toLocaleDateString() : 'N/A'}`);
        console.log(`Vencimiento: ${t.fechaVencimiento || "Sin vencimiento"}`);
        console.log("------------------------");
    });
}

/**
 * Guarda la lista de tareas en un archivo JSON. (Función Impura)
 * @param lista La lista de tareas a guardar.
 */
export function guardarEnArchivo(lista: ReadonlyArray<Tarea>): void {
    try {
        fs.writeFileSync(ARCHIVO_TAREAS, JSON.stringify(lista, null, 2), "utf8");
        console.log("Tareas guardadas exitosamente.");
    } catch (error) {
        console.error("Error al guardar el archivo:", error);
    }
}

/**
 * Carga la lista de tareas desde un archivo JSON. (Función Impura)
 * @returns La lista de tareas cargada o un array vacío si no existe.
 */
export function cargarDeArchivo(): Tarea[] {
    if (!fs.existsSync(ARCHIVO_TAREAS)) {
        console.log("Archivo de tareas no encontrado. Iniciando con lista vacía.");
        return [];
    }
    try {
        const contenido = fs.readFileSync(ARCHIVO_TAREAS, "utf8");
        return JSON.parse(contenido) as Tarea[];
    } catch (error) {
        console.error("Error al cargar el archivo. Iniciando con lista vacía.", error);
        return [];
    }
}