import { useState } from 'react';

// Menu search, categories and cart rules (shared by the POS and the customer pages). cart = { [menuItemId]: qty }
export function useMenuPicker(menu, setCart) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const change = (itemId, delta) =>
    setCart(c => {
      const qty = Math.max(0, (c[itemId] || 0) + delta);
      const next = { ...c, [itemId]: qty };
      if (!qty) delete next[itemId];
      return next;
    });

  // menu arrives in heading order from the server, so Set keeps that order
  const categories = ['All', ...new Set(menu.map(m => m.category))];
  const shown = menu.filter(m =>
    (category === 'All' || m.category === category) &&
    m.name.toLowerCase().includes(search.toLowerCase())
  );
  const sections = [...new Set(shown.map(m => m.category))].map(cat => ({
    cat,
    tag: shown.find(m => m.category === cat)?.category_tag,
    items: shown.filter(m => m.category === cat),
  }));
  return { search, setSearch, category, setCategory, change, categories, shown, sections };
}

export const cartToItems = (cart) =>
  Object.entries(cart).map(([id, qty]) => ({ menu_item_id: Number(id), qty }));
