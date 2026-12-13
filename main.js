const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

function crearVentana() {
  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 1000,
    minHeight: 600,
    title: 'StickStudio',
    backgroundColor: '#f4f6fb',
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  });
  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
}

const menu = Menu.buildFromTemplate([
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
  ]}
]);

app.whenReady().then(() => {
  Menu.setApplicationMenu(menu);
  crearVentana();
});

app.on('window-all-closed', () => app.quit());
