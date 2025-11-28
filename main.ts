

import { TaskManager } from "./logicaTareas.js";
import {
    pedirDatosTarea,
    mostrarTareas,
    guardarEnArchivo,
    cargarDeArchivo
} from "./io.js";
import PromptSync from "prompt-sync";
import { Estado } from "./modelo.js";

const prompt = PromptSync();


function main() {
    

    let manager = new TaskManager(cargarDeArchivo());

    let opcion: number;
    do {
        console.log("\n--- MENÚ DE TAREAS ---");
        console.log("1. Ver todas las tareas");
        console.log("2. Buscar tarea por título");
        console.log("3. Agregar nueva tarea");
        console.log("4. Editar tarea (Datos y Estado)");
        console.log("5. Borrar tarea");
        console.log("6. Ordenar tareas");
        console.log("7. Ver Estadísticas (PARCIAL)"); 
        console.log("8. Ver Consultas/Inferencias (PENDIENTE)"); 
        console.log("9. Guardar en archivo");
        console.log("0. Salir");

        opcion = Number(prompt("Seleccione una opción: "));

        switch (opcion) {
            case 1:
                mostrarTareas(manager.tareas);
                break;
            case 2:
                const busqueda = prompt("Texto a buscar en el título: ");
                mostrarTareas(manager.buscarPorTitulo(busqueda));
                break;
            case 3:
                try {
                    const datos = pedirDatosTarea();
                  
                    manager = manager.agregarTarea(datos);
                    console.log("Tarea agregada.");
                } catch (error: any) {
                    console.error("Error al agregar tarea:", error.message);
                }
                break;
            case 4: {
                mostrarTareas(manager.tareas);
                const id = prompt("ID de la tarea a editar: ");
                
               
                const datos = pedirDatosTarea();

              
                let nuevoEstado: Estado | undefined;
                let estadoInput: string | null;
                do {
                    estadoInput = prompt(`Nuevo estado (Vacío para omitir, ${Object.values(Estado).join("/")}): `);
                    if (estadoInput === null || estadoInput.trim() === "") {
                        break; 
                    }
                    const key = Object.keys(Estado).find(k => Estado[k as keyof typeof Estado] === estadoInput);
                    if (key) {
                        nuevoEstado = Estado[key as keyof typeof Estado];
                        break;
                    }
                    console.log("Estado inválido. Intente de nuevo.");
                } while (true);

                const cambios: any = { ...datos, estado: nuevoEstado };
                const cambiosValidos = Object.fromEntries(
                    Object.entries(cambios).filter(([, value]) => value !== null && value !== undefined && value !== "")
                );
                
                manager = manager.editarTarea(id, cambiosValidos);
                console.log("Tarea editada.");
                break;
            }
            case 5:
                mostrarTareas(manager.tareas);
                const idBorrar = prompt("ID de la tarea a borrar: ");
                manager = manager.borrarTarea(idBorrar);
                console.log("Tarea borrada.");
                break;
            case 6: {
                const opcionesOrden = ['titulo', 'fechaVencimiento', 'fechaCreacion', 'dificultad'] as const;
                const attr = prompt(`Ordenar por (${opcionesOrden.join("/")}): `) as typeof opcionesOrden[number];
                
                if (opcionesOrden.includes(attr)) {
                    const tareasOrdenadas = manager.ordenarPor(attr);
                    mostrarTareas(tareasOrdenadas);
                } else {
                    console.log("Opción de ordenamiento inválida.");
                }
                break;
            }
            case 7: {
             
                console.log("\n--- ESTADÍSTICAS PARCIALES ---");
                console.log(`Total de Tareas: ${manager.getTotalTareas()}`);
                const stats = manager.getEstadisticasPorEstado();
                console.log("\nTareas por Estado:");
                for (const estado in stats) {
                    const s = stats[estado as keyof typeof stats];
                    console.log(`  - ${estado}: ${s.cantidad} (${s.porcentaje.toFixed(2)}%)`);
                }
                break;
            }
            case 8: {
             
                console.log("\n--- CONSULTAS/INFERENCIAS ---");
                console.log("Esta funcionalidad aún no ha sido implementada.");
                // Aquí irían: Listado de prioridad alta, Tareas vencidas, etc.
                break;
            }
            case 9:
                guardarEnArchivo(manager.tareas);
                break;
            case 0:
                console.log("Saliendo...");
                break;
            default:
                console.log("Opción inválida.");
        }
    } while (opcion !== 0);
}

main();