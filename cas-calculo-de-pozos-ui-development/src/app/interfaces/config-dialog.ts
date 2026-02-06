export interface ConfigDialog {
  encabezado: {
    icon: string | null;
    titulo: string | null;
    mensaje: string | null;
  } | null;

  contenido: {  icon: string | null;
                titulo: string | null;
                mensaje: string | null}[] | null;

  buttonName1: string | null;
  buttonName2: string | null;
  buttonName3: string | null;

  disable: boolean;
}
