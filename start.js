const { mainMenuKeyboard } = require('../keyboards');
const { saveUsers } = require('../dataStore');

module.exports = (bot) => {
  bot.command('start', async (ctx) => {
    const userExists = data.users.find(u => u.telegram_id === ctx.from.id);
    if (!userExists) {
      data.users.push({
        telegram_id: ctx.from.id,
        username: ctx.from.username || '',
        first_name: ctx.from.first_name,
        last_name: ctx.from.last_name || '',
        registered_at: new Date().toISOString()
      });
      await saveUsers();
    }

    await ctx.reply(
      `👋 Добро пожаловать в ресторан «Александр Инвест Групп»!\n\n` +
      `🍕 Итальянская и европейская кухня\n` +
      `🕒 Пн-Пт: 18:00 — 02:00\n` +
      `🕒 Сб-Вс: 18:00 — 05:00\n` +
      `📍 ул. Примерная, д. 123\n\n` +
      `Выберите действие:`,
      { reply_markup: mainMenuKeyboard }
    );
  });
};