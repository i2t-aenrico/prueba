
export interface ExtractoCabPKJSON{
  idJuego: number,
  sorNro: number
}

export interface ExtractoCabecera {
    extractoCabPKJSON:         ExtractoCabPKJSON;
    loteria:                   string;
    idSor:                     string;
    estado:                    number;
    confParcial:               string;
    fechaHora:                 string;
    fechaHoraPro:              string;
    fechaHoraPres:             string;
    localidad:                 string;
    autoridadCargo1:           string;
    autoridadNombre1:          string;
    autoridadCargo2:           string;
    autoridadNombre2:          string;
    autoridadCargo3:           string;
    autoridadNombre3:          string;
    autoridadCargo4:           string;
    autoridadNombre4:          string;
    pozoEstimadoProximoSorteo: number;
}

export interface ExtractoImpreso {
    ID_sor:               string;
    autoridad_cargo1:     string;
    autoridad_cargo2:     string;
    autoridad_cargo3:     string;
    autoridad_cargo4:     string;
    autoridad_nombre1:    string;
    autoridad_nombre2:    string;
    autoridad_nombre3:    string;
    autoridad_nombre4:    string;
    cadaUnoPre1:          number;
    cadaUnoPre2:          number;
    cadaUnoPre3:          number;
    cadaUnoPre4:          number;
    cadaUnoPre5:          number;
    cantAciertos1:        number;
    cantAciertos2:        number;
    cantAciertos3:        number;
    cantAciertos4:        number;
    cantAciertos5:        number;
    cantGanPre1:          number;
    cantGanPre2:          number;
    cantGanPre3:          number;
    cantGanPre4:          number;
    cantGanPre5:          number;
    cifras:               number;
    de_modalidad:         string;
    descPre1:             string;
    descPre2:             string;
    descPre3:             string;
    descPre4:             string;
    descPre5:             string;
    desc_juego:           string;
    estado:               string;
    fecha_hora:           string;
    fecha_hora_disp:      string;
    fecha_hora_fin:       string;
    fecha_hora_ini:       string;
    fecha_hora_pres:      string;
    fecha_hora_pres_disp: string;
    fecha_hora_pro:       string;
    idPre1:               string;
    idPre2:               string;
    idPre3:               string;
    idPre4:               string;
    idPre5:               string;
    id_juego:             number;
    id_modalidad:         number;
    localidad:            string;
    minAsePre1:           number;
    minAsePre2:           number;
    minAsePre3:           number;
    minAsePre4:           number;
    minAsePre5:           number;
    mod_valapu:           string;
    msgRet:               string;
    nro_qn6_bri_1:        string;
    nro_qn6_bri_2:        string;
    nro_qn6_bri_3:        string;
    nro_qn6_bri_4:        string;
    nro_qn6_bri_5:        string;
    nro_qn6_bri_6:        string;
    nro_qn6_bri_7:        string;
    nro_qn6_bri_8:        string;
    nro_qn6_bri_9:        string;
    nro_qn6_bri_10:       string;
    nro_qn6_bri_11:       string;
    nro_qn6_bri_12:       string;
    nro_qn6_bri_13:       string;
    nro_qn6_bri_14:       string;
    nro_qn6_bri_15:       string;
    nro_qn6_bri_16:       string;
    nro_qn6_bri_17:       string;
    nro_qn6_bri_18:       string;
    nro_qn6_bri_19:       string;
    nro_qn6_bri_20:       string;
    nro_qn6_bri_21:       string;
    nro_qn6_bri_22:       string;
    nro_qn6_bri_23:       string;
    nro_qn6_bri_24:       string;
    nro_qn6_bri_25:       number;
    nro_qn6_bri_26:       number;
    nro_qn6_bri_27:       number;
    nro_qn6_bri_28:       number;
    nro_qn6_bri_29:       number;
    nro_qn6_bri_30:       number;
    orden:                number;
    pozPre1:              number;
    pozPre2:              number;
    pozPre3:              number;
    pozPre4:              number;
    pozPre5:              number;
    pozo_est_pro:         number;
    sor_nro:              number;
    vacante1:             number;
    vacante2:             number;
    vacante3:             number;
    vacante4:             number;
    vacante5:             number;
}

export interface PremioSorteoPKJSON{
  idPremio: number,
  sorteo: number
}

export interface PremioSorteo {
  premioSorteoPKJSON: PremioSorteoPKJSON,
  idJuego: number,
  idModalidad: number,
  cantAciertos: number,
  cantGanadores: number,
  importePremio: string,
  vacante: string,
  secuencia: number,
  importePozo: string
}

export interface ValorApuestaPKJSON{
  idJuego: number,
  sorteo: number,
  modalidad: number
}

export interface ValorApuesta {
  valorApuestaPKJSON: ValorApuestaPKJSON,
  modValApu: string
}

export interface ExtractoValorApuesta {
  modalidad1: string,
  modalidad2: string,
  modalidad3: string,
  modalidad4: string,
  modalidad5: string,
  modalidad7: string
}