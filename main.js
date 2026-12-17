const { app, BrowserWindow, Menu, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');

const PRUEBA = process.env.STICK_SMOKE === '1';

// Con gráficos antiguos (como los de muchas laptops con Celeron) la aceleración por hardware
// puede dejar la ventana en blanco o cerrar el programa sin avisar.
app.disableHardwareAcceleration();
app.setAppUserModelId('com.evs.stickstudio');

let rutaLog = '';
function log(txt) {
  try {
    if (!rutaLog) rutaLog = path.join(app.getPath('userData'), 'registro.txt');
    fs.appendFileSync(rutaLog, new Date().toISOString() + ' ' + txt + '\n');
  } catch (e) {}
}

process.on('uncaughtException', err => {
  log('uncaughtException: ' + ((err && err.stack) || err));
  if (PRUEBA) { app.exit(6); return; }
  try { dialog.showErrorBox('StickStudio', 'Ocurrió un error inesperado:\n' + ((err && err.message) || err) + '\n\nRegistro: ' + rutaLog); } catch (e) {}
});
process.on('unhandledRejection', err => log('unhandledRejection: ' + ((err && err.stack) || err)));

let win = null;

function crearVentana() {
  win = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 1000,
    minHeight: 600,
    title: 'StickStudio',
    backgroundColor: '#f4f6fb',
    show: false,
    icon: path.join(__dirname, 'src', 'icono.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  });

  const mostrar = () => { if (win && !win.isDestroyed() && !win.isVisible()) win.show(); };
  win.once('ready-to-show', mostrar);
  setTimeout(mostrar, 5000);

  const wc = win.webContents;
  wc.on('did-fail-load', (e, codigo, desc, url, principal) => {
    log('did-fail-load ' + codigo + ' ' + desc + ' ' + url);
    if (!principal) return;
    mostrar();
    if (PRUEBA) { app.exit(2); return; }
    dialog.showErrorBox('StickStudio', 'No se pudo cargar la pantalla principal (' + desc + ').\n\nRegistro: ' + rutaLog);
  });
  wc.on('render-process-gone', (e, d) => {
    log('render-process-gone: ' + d.reason);
    if (PRUEBA) { app.exit(3); return; }
    dialog.showErrorBox('StickStudio', 'La pantalla del programa se cerró (' + d.reason + ').\nVuelve a abrir StickStudio.\n\nRegistro: ' + rutaLog);
  });
  wc.on('console-message', (e, nivel, msg, linea, origen) => {
    if (nivel >= 3) log('error en pantalla: ' + msg + ' (' + origen + ':' + linea + ')');
  });
  wc.on('did-finish-load', async () => {
    log('pantalla cargada');
    if (!PRUEBA) return;
    try {
      const ok = await wc.executeJavaScript("typeof window.StickGen === 'object' && typeof window.StickDB === 'object' && typeof window.StickExp === 'object' && typeof window.StickPol === 'object' && !!document.getElementById('vista-dashboard')");
      log('PRUEBA ' + (ok ? 'CORRECTA' : 'FALLIDA: faltan partes del programa'));
      app.exit(ok ? 0 : 4);
    } catch (err) {
      log('PRUEBA con error: ' + err.message);
      app.exit(5);
    }
  });

  win.loadFile(path.join(__dirname, 'src', 'index.html')).catch(err => log('loadFile: ' + err.message));
}

function crearMenu() {
  return Menu.buildFromTemplate([
    { label: 'Archivo', submenu: [
      { label: 'Salir', accelerator: 'Alt+F4', role: 'quit' }
    ]},
    { label: 'Edición', submenu: [
      { label: 'Deshacer', role: 'undo' },
      { label: 'Rehacer', role: 'redo' },
      { type: 'separator' },
      { label: 'Cortar', role: 'cut' },
      { label: 'Copiar', role: 'copy' },
      { label: 'Pegar', role: 'paste' },
      { label: 'Seleccionar todo', role: 'selectAll' }
    ]},
    { label: 'Ver', submenu: [
      { label: 'Pantalla completa', role: 'togglefullscreen' },
      { label: 'Acercar', role: 'zoomIn' },
      { label: 'Alejar', role: 'zoomOut' },
      { label: 'Tamaño normal', role: 'resetZoom' }
    ]},
    { label: 'Ayuda', submenu: [
      { label: 'Mostrar registro de errores', click: () => { log('registro consultado'); shell.showItemInFolder(rutaLog); } },
      { label: 'Herramientas de desarrollo', role: 'toggleDevTools' }
    ]}
  ]);
}

if (!PRUEBA && !app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) {
      if (win.isMinimized()) win.restore();
      win.show();
      win.focus();
    }
  });
  app.whenReady().then(() => {
    log('Inicio v' + app.getVersion() + ' · Electron ' + process.versions.electron + ' · ' + process.platform + ' ' + process.arch);
    Menu.setApplicationMenu(crearMenu());
    crearVentana();
    if (PRUEBA) setTimeout(() => { log('PRUEBA: tiempo agotado'); app.exit(7); }, 90000);
  });
  app.on('window-all-closed', () => app.quit());
}
