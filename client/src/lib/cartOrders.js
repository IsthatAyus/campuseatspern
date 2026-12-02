export function groupCartItemsByRestaurant(cartItems) {
  const groups = new Map();

  for (const item of cartItems) {
    if (item.restaurant_id == null || item.menu_item_id == null) {
      throw new Error('An item is missing its canteen details. Remove it and add it again from the menu.');
    }

    const items = groups.get(item.restaurant_id) || [];
    items.push(item);
    groups.set(item.restaurant_id, items);
  }

  return [...groups].map(([restaurantId, items]) => ({
    restaurantId,
    items,
    total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  }));
}
