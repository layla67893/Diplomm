const fs = require('fs').promises;
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');

global.data = {
  menu: [],
  orders: [],
  reservations: [],
  users: []
};

const tables = require('./data/tables.json');

async function loadData() {
  try { data.menu = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'menu.json'), 'utf-8')); } catch (e) { data.menu = []; }
  try { data.orders = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'orders.json'), 'utf-8')); } catch (e) { data.orders = []; }
  try { data.reservations = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'reservations.json'), 'utf-8')); } catch (e) { data.reservations = []; }
  try { data.users = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'users.json'), 'utf-8')); } catch (e) { data.users = []; }
}

async function saveMenu() { await fs.writeFile(path.join(DATA_DIR, 'menu.json'), JSON.stringify(data.menu, null, 2)); }
async function saveOrders() { await fs.writeFile(path.join(DATA_DIR, 'orders.json'), JSON.stringify(data.orders, null, 2)); }
async function saveReservations() { await fs.writeFile(path.join(DATA_DIR, 'reservations.json'), JSON.stringify(data.reservations, null, 2)); }
async function saveUsers() { await fs.writeFile(path.join(DATA_DIR, 'users.json'), JSON.stringify(data.users, null, 2)); }
function getTables() { return tables; }

module.exports = { loadData, saveMenu, saveOrders, saveReservations, saveUsers, getTables };