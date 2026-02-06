export interface Maletin {
        idActa: string;
        idSorteo: string;
        hayDatos?:boolean, //Este dato es para el modal de maletin, para diferenciar entre editar y crear
        malSorId: string,
        malId: string,
        malDesc: string,
        uso: string,
        msr_precinto_colocado: number,
        msr_precinto_retirado: number
}

