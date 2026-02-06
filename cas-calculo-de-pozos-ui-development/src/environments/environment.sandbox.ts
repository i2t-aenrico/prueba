
export const environment = {
  logger_interceptor: true,
  enviroment: "sandbox",
  api_dev_cas: "https://sbxa.loteriasantafe.gov.ar:3001/",
  api_url_extractos: "https://sbxa.loteriasantafe.gov.ar:3001/",
  jasper_url:"https://sbx.loteriasantafe.gov.ar/jasper/Ejecutar_Reportes2.php?",

  // websocket configuracion
  ws_url: 'https://sbxa.loteriasantafe.gov.ar:3009/', // en dev, ws://
  ws_path: '/socket.io', //
  ws_max_backfill: 10, // el cliente pedirá solo los últimos N mensajes
  ws_force_websocket: false, // true si querés desactivar polling
}
