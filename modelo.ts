
/**
 * Enumeración para el estado de una tarea.
 */
export enum Estado {
    PENDIENTE = "Pendiente",
    EN_CURSO = "En Curso",
    TERMINADA = "Terminada",
    CANCELADA = "Cancelada"
}

/**
 * Enumeración para la dificultad de una tarea.
 */
export enum Dificultad {
    FACIL = "Fácil",
    MEDIA = "Media",
    DIFICIL = "Difícil"
}

/**
 * Interfaz para la estructura de una Tarea (Inmutable).
 */
export interface Tarea {
    readonly id: string;
    readonly titulo: string;
    readonly descripcion: string;
    readonly estado: Estado;
    readonly dificultad: Dificultad;
    readonly fechaCreacion: string;
    readonly fechaUltimaEdicion: string;
    readonly fechaVencimiento: string | null;
}

/**
 * Interfaz para los datos necesarios al crear o actualizar una tarea.
 */
export interface DatosTarea {
    titulo: string;
    descripcion?: string;
    dificultad?: Dificultad;
    fechaVencimiento?: string | null;
}

/**
 * Función auxiliar para congelar profundamente un objeto, forzando la inmutabilidad (Programación Funcional).
 * @param obj El objeto a congelar.
 * @returns El objeto congelado.
 */
const congelar = <T>(obj: T): Readonly<T> => {
    Object.freeze(obj);
    Object.keys(obj).forEach((clave) => {
        const value = (obj as any)[clave];
        if (typeof value === "object" && value !== null && !Object.isFrozen(value)) {
            congelar(value);
        }
    });
    return obj as Readonly<T>;
};

/**
 * Crea una tarea nueva con valores por defecto y un ID único. (Función Pura)
 * @param datos Los datos iniciales de la tarea.
 * @returns Una nueva instancia de Tarea inmutable.
 */
export function crearTarea({ 
    titulo, 
    descripcion = "", 
    dificultad = Dificultad.FACIL, 
    fechaVencimiento = null 
}: DatosTarea): Tarea {
    if (!titulo || titulo.trim() === "") throw new Error("El título es obligatorio.");
    
    const ahora = new Date().toISOString();
    const tarea: Tarea = {
        id: crypto.randomUUID(),
        titulo,
        descripcion: descripcion || "",
        estado: Estado.PENDIENTE,
        dificultad: dificultad || Dificultad.FACIL,
        fechaCreacion: ahora,
        fechaUltimaEdicion: ahora,
        fechaVencimiento: fechaVencimiento || null
    };
    return congelar(tarea);
}

/**
 * Actualiza una tarea con nuevos cambios, manteniendo la inmutabilidad. (Función Pura)
 * @param tarea La tarea original.
 * @param cambios Los cambios a aplicar.
 * @returns Una nueva instancia de Tarea inmutable con los cambios.
 */
export function actualizarTarea(tarea: Tarea, cambios: Partial<DatosTarea & { estado: Estado }>): Tarea {
    if (Object.keys(cambios).length === 0) return tarea;

    const nueva: Tarea = {
        ...tarea,
        ...cambios,
        fechaUltimaEdicion: new Date().toISOString()
    } as Tarea; 

    return congelar(nueva);
}