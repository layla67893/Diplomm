const { InlineKeyboard } = require('grammy');

module.exports = (bot) => {
  bot.hears('🛒 Корзина', async (ctx) => {
    const cart = ctx.session.cart;
    if (cart.length === 0) {
      return ctx.reply('🛒 Ваша корзина пуста.');
    }

    let total = 0;
    const itemsText = cart.map((entry, idx) => {
      const sum = entry.price * entry.quantity;
      total += sum;
      return `${idx + 1}. ${entry.name} x ${entry.quantity} = ${sum.toFixed(2)}₽`;
    }).join('\n');

    const keyboard = new InlineKeyboard()
      .text('🗑️ Очистить корзину', 'clear_cart')
      .text('📦 Оформить заказ', 'start_order');

    await ctx.reply(
      `🛒 *Ваша корзина:*\n\n${itemsText}\n\n💰 *Итого: ${total.toFixed(2)}₽*`,
      { reply_markup: keyboard, parse_mode: 'Markdown' }
    );
  });

  bot.callbackQuery('clear_cart', async (ctx) => {
    ctx.session.cart = [];
    await ctx.editMessageText('✅ Корзина очищена.');
  });
};