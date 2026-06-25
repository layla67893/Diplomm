const { InlineKeyboard } = require('grammy');

module.exports = (bot) => {
  bot.hears('📦 Заказать', async (ctx) => {
    if (ctx.session.cart.length === 0) {
      return ctx.reply('🛒 Ваша корзина пуста. Сначала добавьте блюда из меню.');
    }
    await ctx.conversation.enter('orderConversation');
  });

  bot.callbackQuery('start_order', async (ctx) => {
    if (ctx.session.cart.length === 0) {
      await ctx.answerCallbackQuery('Корзина пуста!');
      return ctx.reply('🛒 Ваша корзина пуста. Сначала добавьте блюда из меню.');
    }
    await ctx.conversation.enter('orderConversation');
  });

  bot.hears('📋 Мои заказы', async (ctx) => {
    const myOrders = data.orders
      .filter(o => o.userId === ctx.from.id)
      .reverse()
      .slice(0, 10);

    if (myOrders.length === 0) {
      return ctx.reply('📋 У вас пока нет заказов.');
    }

    const text = myOrders.map(o => {
      const items = o.items.map(i => `• ${i.name} x${i.quantity}`).join('\n');
      return `📦 *Заказ №${o.id}*\n${items}\n💰 ${o.total_price}₽ | ${o.status}\n🕒 ${o.desired_pickup_time}`;
    }).join('\n\n');

    await ctx.reply(`📋 *Ваши последние заказы:*\n\n${text}`, { parse_mode: 'Markdown' });
  });
};