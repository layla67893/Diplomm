const { categoriesKeyboard, itemsKeyboard } = require('../keyboards');

module.exports = (bot) => {
  bot.hears('🍽️ Меню', async (ctx) => {
    if (data.menu.length === 0) return ctx.reply('📭 Меню пока пусто.');
    await ctx.reply('📋 Выберите категорию:', { reply_markup: categoriesKeyboard() });
  });

  bot.callbackQuery(/^cat_(.+)$/, async (ctx) => {
    await ctx.editMessageText(`🍽️ ${ctx.match[1]}`, {
      reply_markup: itemsKeyboard(ctx.match[1], 0)
    });
  });

  bot.callbackQuery(/^page_(.+)_(\d+)$/, async (ctx) => {
    await ctx.editMessageText(`🍽️ ${ctx.match[1]}`, {
      reply_markup: itemsKeyboard(ctx.match[1], parseInt(ctx.match[2]))
    });
  });

  bot.callbackQuery('back_to_categories', async (ctx) => {
    await ctx.editMessageText('📋 Выберите категорию:', { reply_markup: categoriesKeyboard() });
  });

  bot.callbackQuery('noop', async (ctx) => { await ctx.answerCallbackQuery(); });

  bot.callbackQuery(/^info_(\d+)$/, async (ctx) => {
    const item = data.menu.find(m => m.id === parseInt(ctx.match[1]));
    if (!item) return ctx.answerCallbackQuery('❌ Не найдено.');
    await ctx.answerCallbackQuery({
      text: `${item.name} | ${item.price}₽ | ${item.description}`,
      show_alert: true
    });
  });
};