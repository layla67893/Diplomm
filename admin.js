const { InlineKeyboard } = require('grammy');
const { saveReservations } = require('../dataStore');

const adminIds = (process.env.ADMIN_IDS || '').split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));

module.exports = (bot) => {
  // Подтверждение брони
  bot.callbackQuery(/^confirm_(\d+)$/, async (ctx) => {
    if (!adminIds.includes(ctx.from.id)) return ctx.answerCallbackQuery('⛔ Нет доступа.');

    const reservation = data.reservations.find(r => r.id === parseInt(ctx.match[1]));
    if (!reservation) return ctx.answerCallbackQuery('Бронь не найдена.');

    reservation.status = 'confirmed';
    await saveReservations();

    await ctx.editMessageText(
      `✅ БРОНЬ ПОДТВЕРЖДЕНА\n\n` +
      `👤 ${reservation.firstName} (@${reservation.username})\n` +
      `🪑 Стол №${reservation.table_number}\n` +
      `📅 ${reservation.reservation_date}\n` +
      `⏰ ${reservation.startTime || reservation.start_time} — ${reservation.endTime || reservation.end_time}\n` +
      `👥 ${reservation.persons_count} чел.`
    );

    try {
      await ctx.api.sendMessage(
        reservation.userId,
        `✅ Ваша бронь подтверждена!\n\n` +
        `🪑 Стол №${reservation.table_number}\n` +
        `📅 ${reservation.reservation_date}\n` +
        `⏰ ${reservation.startTime || reservation.start_time} — ${reservation.endTime || reservation.end_time}\n` +
        `👥 ${reservation.persons_count} чел.\n\nЖдём вас!`
      );
    } catch (e) {}

    await ctx.answerCallbackQuery('✅ Подтверждено');
  });

  // Отклонение брони
  bot.callbackQuery(/^reject_(\d+)$/, async (ctx) => {
    if (!adminIds.includes(ctx.from.id)) return ctx.answerCallbackQuery('⛔ Нет доступа.');

    const reservation = data.reservations.find(r => r.id === parseInt(ctx.match[1]));
    if (!reservation) return ctx.answerCallbackQuery('Бронь не найдена.');

    reservation.status = 'cancelled';
    await saveReservations();

    await ctx.editMessageText(
      `❌ БРОНЬ ОТКЛОНЕНА\n\n` +
      `👤 ${reservation.firstName} (@${reservation.username})\n` +
      `🪑 Стол №${reservation.table_number}\n` +
      `📅 ${reservation.reservation_date}\n` +
      `⏰ ${reservation.startTime || reservation.start_time} — ${reservation.endTime || reservation.end_time}\n` +
      `👥 ${reservation.persons_count} чел.`
    );

    try {
      await ctx.api.sendMessage(
        reservation.userId,
        `❌ К сожалению, ваша бронь отклонена.\n\n` +
        `🪑 Стол №${reservation.table_number}\n` +
        `📅 ${reservation.reservation_date}\n` +
        `⏰ ${reservation.startTime || reservation.start_time}\n\n` +
        `Пожалуйста, выберите другое время.`
      );
    } catch (e) {}

    await ctx.answerCallbackQuery('❌ Отклонено');
  });
};