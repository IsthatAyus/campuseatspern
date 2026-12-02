import test from 'node:test';
import assert from 'node:assert/strict';
import { groupCartItemsByRestaurant } from './cartOrders.js';

test('groups cart items by restaurant and calculates each order total', () => {
  const groups = groupCartItemsByRestaurant([
    { menu_item_id: 1, restaurant_id: 10, price: 4, quantity: 2 },
    { menu_item_id: 2, restaurant_id: 20, price: 3.5, quantity: 1 },
    { menu_item_id: 3, restaurant_id: 10, price: 2, quantity: 3 },
  ]);

  assert.deepEqual(groups, [
    {
      restaurantId: 10,
      items: [
        { menu_item_id: 1, restaurant_id: 10, price: 4, quantity: 2 },
        { menu_item_id: 3, restaurant_id: 10, price: 2, quantity: 3 },
      ],
      total: 14,
    },
    {
      restaurantId: 20,
      items: [{ menu_item_id: 2, restaurant_id: 20, price: 3.5, quantity: 1 }],
      total: 3.5,
    },
  ]);
});

test('rejects cart items without order identifiers', () => {
  assert.throws(
    () => groupCartItemsByRestaurant([{ menu_item_id: 1, price: 5, quantity: 1 }]),
    /missing its canteen details/
  );
});
