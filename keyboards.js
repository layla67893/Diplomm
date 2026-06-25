const { Keyboard, InlineKeyboard } = require('grammy');

const mainMenuKeyboard = new Keyboard()
  .text('🍽️ Меню').text('📅 Забронировать стол')
  .row()
  .text('🏠 О заведении')
  .resized()
  .placeholder('Выберите действие:');

function categoriesKeyboard() {
  const categories = [...new Set(data.menu.map(item => item.category))];
  const keyboard = new InlineKeyboard();
  categories.forEach(cat => {
    keyboard.text(cat, `cat_${cat}`);
    keyboard.row();
  });
  return keyboard;
}

function itemsKeyboard(category, page = 0) {
  const items = data.menu.filter(item => item.category === category);
  const itemsPerPage = 5;
  const totalPages = Math.ceil(items.length / itemsPerPage);
  const start = page * itemsPerPage;
  const pageItems = items.slice(start, start + itemsPerPage);

  const keyboard = new InlineKeyboard();
  pageItems.forEach(item => {
    keyboard.text(`${item.name} - ${item.price}₽`, `info_${item.id}`);
    keyboard.row();
  });

  if (totalPages > 1) {
    const paginationRow = [];
    if (page > 0) {
      paginationRow.push(InlineKeyboard.text('⬅️ Назад', `page_${category}_${page - 1}`));
    }
    paginationRow.push(InlineKeyboard.text(`${page + 1}/${totalPages}`, `noop`));
    if (page < totalPages - 1) {
      paginationRow.push(InlineKeyboard.text('➡️ Вперёд', `page_${category}_${page + 1}`));
    }
    keyboard.row(...paginationRow);
  }

  keyboard.text('⬅️ К категориям', 'back_to_categories');
  return keyboard;
}

module.exports = { mainMenuKeyboard, categoriesKeyboard, itemsKeyboard };