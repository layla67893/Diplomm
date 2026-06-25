require('dotenv').config();
const { Bot, session, InlineKeyboard } = require('grammy');

const bot = new Bot(process.env.BOT_TOKEN);

bot.use(session({ initial: () => ({}) }));

bot.catch((err) => {
  console.error('Ошибка:', err.error?.description || err.message);
});

const fs = require('fs');
const path = require('path');

function loadReservations() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, '..', 'restaurant-bot-js', 'data', 'reservations.json'), 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function loadTables() {
  try {
    return require(path.join(__dirname, '..', 'restaurant-bot-js', 'data', 'tables.json'));
  } catch (e) {
    return [];
  }
}

const MONTHS = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

const DAYS_OF_WEEK_RU = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function buildMonthKeyboard(startYear, startMonth) {
  const keyboard = new InlineKeyboard();
  let count = 0;
  for (let i = 0; i < 12; i++) {
    let month = (startMonth + i) % 12;
    let year = startYear + Math.floor((startMonth + i) / 12);
    keyboard.text(`${MONTHS[month]} ${year}`, `month_${year}_${month}`);
    count++;
    if (count % 3 === 0) keyboard.row();
  }
  return keyboard;
}

function buildDayKeyboard(year, month) {
  const reservations = loadReservations().filter(r => r.status === 'confirmed' || r.status === 'pending');
  const days = getDaysInMonth(year, month);
  const keyboard = new InlineKeyboard();

  DAYS_OF_WEEK_RU.forEach(d => keyboard.text(d, 'noop'));
  keyboard.row();

  const first = new Date(year, month, 1).getDay();
  const startIdx = first === 0 ? 6 : first - 1;
  for (let i = 0; i < startIdx; i++) keyboard.text('·', 'noop');

  let cnt = startIdx;
  for (let d = 1; d <= days; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const hasBooking = reservations.some(r => r.reservation_date === dateStr);
    const label = hasBooking ? `${d}🔴` : `${d}🔵`;
    keyboard.text(label, `day_${year}_${month}_${d}`);
    cnt++;
    if (cnt % 7 === 0) keyboard.row();
  }

  keyboard.row();
  keyboard.text('🔙 К месяцам', 'back_to_months');
  return keyboard;
}

// /start
bot.command('start', async (ctx) => {
  const now = new Date();
  await ctx.reply('📅 Календарь броней\n🔵 Свободно | 🔴 Есть брони\n\nВыберите месяц:', {
    reply_markup: buildMonthKeyboard(now.getFullYear(), now.getMonth())
  });
});

// /clear
bot.command('clear', async (ctx) => {
  const fp = path.join(__dirname, '..', 'restaurant-bot-js', 'data', 'reservations.json');
  fs.writeFileSync(fp, '[]', 'utf-8');
  await ctx.reply('✅ Все брони удалены.');
});

// Месяц → дни
bot.callbackQuery(/^month_(\d+)_(\d+)$/, async (ctx) => {
  const year = parseInt(ctx.match[1]);
  const month = parseInt(ctx.match[2]);
  await ctx.editMessageText(
    `📅 ${MONTHS[month]} ${year}\n🔵 Свободно | 🔴 Есть брони\n\nВыберите дату:`,
    { reply_markup: buildDayKeyboard(year, month) }
  );
});

// День → брони
bot.callbackQuery(/^day_(\d+)_(\d+)_(\d+)$/, async (ctx) => {
  const year = parseInt(ctx.match[1]);
  const month = parseInt(ctx.match[2]);
  const day = parseInt(ctx.match[3]);
  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const reservations = loadReservations().filter(r =>
    r.reservation_date === dateStr &&
    (r.status === 'confirmed' || r.status === 'pending')
  );

  if (reservations.length === 0) {
    await ctx.answerCallbackQuery({ text: '🔵 На эту дату броней нет', show_alert: true });
    return;
  }

  const tables = loadTables();
  let text = `📅 ${dateStr}\n🔴 Брони:\n\n`;
  
  reservations.forEach(r => {
    const table = tables.find(t => t.id === r.table_id);
    text += `🪑 Стол №${r.table_number} (${table ? table.description : '-'})\n`;
    text += `👤 ${r.firstName} (@${r.username})\n`;
    text += `⏰ ${r.startTime || r.start_time} - ${r.endTime || r.end_time}\n`;
    text += `👥 ${r.persons_count} чел.\n`;
    text += `📊 ${r.status === 'confirmed' ? 'Подтверждена' : 'Ожидает'}\n\n`;
  });

  const keyboard = new InlineKeyboard();
  keyboard.text('🔙 К дням', `back_to_days_${year}_${month}`);

  await ctx.editMessageText(text, { reply_markup: keyboard });
});

// Назад к дням
bot.callbackQuery(/^back_to_days_(\d+)_(\d+)$/, async (ctx) => {
  const year = parseInt(ctx.match[1]);
  const month = parseInt(ctx.match[2]);
  await ctx.editMessageText(
    `📅 ${MONTHS[month]} ${year}\n🔵 Свободно | 🔴 Есть брони\n\nВыберите дату:`,
    { reply_markup: buildDayKeyboard(year, month) }
  );
});

// К месяцам
bot.callbackQuery('back_to_months', async (ctx) => {
  const now = new Date();
  await ctx.editMessageText('📅 Календарь броней\n🔵 Свободно | 🔴 Есть брони\n\nВыберите месяц:', {
    reply_markup: buildMonthKeyboard(now.getFullYear(), now.getMonth())
  });
});

// noop
bot.callbackQuery('noop', async (ctx) => {
  await ctx.answerCallbackQuery();
});

bot.start();
console.log('🤖 Админ-бот запущен!');