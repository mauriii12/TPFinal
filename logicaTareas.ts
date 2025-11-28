

import { Tarea, crearTarea, actualizarTarea, DatosTarea, Estado, Dificultad } from "./modelo.ts";


export class TaskManager {
  
    private _tareas: ReadonlyArray<Tarea>;

   
    constructor(tareas: Tarea[] = []) {
        this._tareas = tareas;
    }


    public get tareas(): ReadonlyArray<Tarea> {
        return this._tareas;
    }

    /**
     * @param 
     * @returns 
     */
    public agregarTarea(datos: DatosTarea): TaskManager {
        const nuevaTarea = crearTarea(datos);
        const nuevaLista = [...this._tareas, nuevaTarea]; 
        return new TaskManager(nuevaLista as Tarea[]); 
    }

    /**
     
     * @param 
     * @returns 
     */
    public borrarTarea(id: string): TaskManager {
        const nuevaLista = this._tareas.filter(t => t.id !== id); 
        return new TaskManager(nuevaLista as Tarea[]);
    }

    /**
     * @param id El ID de la tarea a editar.
     * @param cambios Los cambios a aplicar.
     * @returns Una nueva instancia de TaskManager.
     */
    public editarTarea(id: string, cambios: Partial<DatosTarea & { estado: Estado }>): TaskManager {
        const nuevaLista = this._tareas.map(t => 
            (t.id === id ? actualizarTarea(t, cambios) : t) 
        );
        return new TaskManager(nuevaLista as Tarea[]);
    }

    /**
     * @param texto El texto a buscar en el título.
     * @returns Una lista filtrada de tareas.
     */
    public buscarPorTitulo(texto: string): ReadonlyArray<Tarea> {
        if (!texto) return this._tareas;
        return this._tareas.filter(t => 
            t.titulo.toLowerCase().includes(texto.toLowerCase()) 
        );
    }

    /**
     * **[FUNCIONALIDAD PENDIENTE DE INTEGRAR EN MAIN]**
     * Filtra las tareas por un estado específico.
     * @param estado El estado por el cual filtrar.
     * @returns Una lista filtrada de tareas.
     */
    public filtrarPorEstado(estado: Estado): ReadonlyArray<Tarea> {
        return this._tareas.filter(t => t.estado === estado); 
    }

    /**
     * @param atributo El atributo por el cual ordenar ('titulo' | 'fechaVencimiento' | 'fechaCreacion' | 'dificultad').
     * @returns Una nueva lista de tareas ordenada.
     */
    public ordenarPor(atributo: 'titulo' | 'fechaVencimiento' | 'fechaCreacion' | 'dificultad'): ReadonlyArray<Tarea> {
        return [...this._tareas].sort((a, b) => {
            switch (atributo) {
                case 'titulo':
                    return a.titulo.localeCompare(b.titulo);
                case 'fechaCreacion':
                    return new Date(a.fechaCreacion).getTime() - new Date(b.fechaCreacion).getTime();
                case 'dificultad':
                    const ordenDificultad: Record<Dificultad, number> = {
                        [Dificultad.FACIL]: 1,
                        [Dificultad.MEDIA]: 2,
                        [Dificultad.DIFICIL]: 3
                    };
                    return ordenDificultad[a.dificultad] - ordenDificultad[b.dificultad];
                case 'fechaVencimiento':
                default:
                    
                    if (!a.fechaVencimiento) return 1;
                    if (!b.fechaVencimiento) return -1;
                    return new Date(a.fechaVencimiento).getTime() - new Date(b.fechaVencimiento).getTime();
            }
        });
    }

    /**
     * Obtiene el número total de tareas. (Estadística)
     */
    public getTotalTareas(): number {
        return this._tareas.length;
    }

    /**
     * Calcula la cantidad y porcentaje de tareas por estado. (Estadística)
     */
    public getEstadisticasPorEstado(): Record<Estado, { cantidad: number; porcentaje: number }> {
        const total = this.getTotalTareas();
        const counts = this._tareas.reduce((acc, t) => {
            acc[t.estado] = (acc[t.estado] || 0) + 1;
            return acc;
        }, {} as Record<Estado, number>);

        const stats: Partial<Record<Estado, { cantidad: number; porcentaje: number }>> = {};
        for (const estado in Estado) {
            const currentEstado = Estado[estado as keyof typeof Estado];
            const cantidad = counts[currentEstado] || 0;
            stats[currentEstado] = {
                cantidad,
                porcentaje: total > 0 ? (cantidad / total) * 100 : 0
            };
        }
        return stats as Record<Estado, { cantidad: number; porcentaje: number }>;
    }
    

}