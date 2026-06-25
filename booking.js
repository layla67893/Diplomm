module.exports = (bot) => {
  bot.hears('📅 Забронировать стол', async (ctx) => {
    await ctx.conversation.enter('bookingConversation');
  });
};