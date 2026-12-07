export interface CartItem {
  foodId: string;
  name: string;
  price: number;
  image: string;
  isVeg: boolean;
  quantity: number;
}

export interface CartState {
  restaurantId: string | null;
  restaurantName: string | null;
  items: CartItem[];
  appliedCouponCode: string | null;
}
