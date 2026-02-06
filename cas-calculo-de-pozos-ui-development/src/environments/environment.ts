export const environment = {
  api_url: "http://10.10.60.170:8079/calculo-pozos",
  autoridades_api_url: "http://10.10.60.170:8079/autoridades-sala/",
  logger_interceptor: true,
  enviroment: "development",
  api_dev_cas: "http://devcas.i2tsa.com.ar:3008/",
  api_url_extractos: "http://devetg.i2tsa.com.ar:3008/",
  jasper_url:"http://devjasper.i2tsa.com.ar/Ejecutar_Reportes2.php?",
  // websocket configuracion
  ws_url: 'https://sbxa.loteriasantafe.gov.ar:3009/', // en dev, ws://
  ws_path: '/socket.io', //
  ws_max_backfill: 10, // el cliente pedirá solo los últimos N mensajes
  ws_force_websocket: false, // true si querés desactivar polling
}