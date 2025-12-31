/*
{"token":"hWN6qJIFAT6AX2kQCzMNq6yJ?key=9ef552125dddb259044b0987b3487493","note":"","attributes":{"fbDebug":"true"},"original_total_price":1946855,"total_price":1946855,"total_discount":0,"total_weight":0.0,"item_count":29,"items":[{"id":49946351173968,"properties":{},"quantity":10,"variant_id":49946351173968,"key":"49946351173968:ffcd64d41c64a4bbca6f0d24d546acd9","title":"The Collection Snowboard: Liquid","price":74995,"original_price":74995,"presentment_price":749.95,"discounted_price":74995,"line_price":749950,"original_line_price":749950,"total_discount":0,"discounts":[],"sku":null,"grams":0,"vendor":"Hydrogen Vendor","taxable":true,"product_id":9819597865296,"product_has_only_default_variant":true,"gift_card":false,"final_price":74995,"final_line_price":749950,"url":"\/products\/the-collection-snowboard-liquid?variant=49946351173968","featured_image":{"aspect_ratio":1.0,"alt":"Top and bottom view of a snowboard. The top view shows a stylized scene of water, trees, mountains,\n        sky and a moon in blue colours. The bottom view has a blue liquid, drippy background with the text “liquid” in\n        a stylized script typeface.","height":1600,"url":"https:\/\/cdn.shopify.com\/s\/files\/1\/0887\/7283\/7712\/files\/Main_b13ad453-477c-4ed1-9b43-81f3345adfd6.jpg?v=1742397542","width":1600},"image":"https:\/\/cdn.shopify.com\/s\/files\/1\/0887\/7283\/7712\/files\/Main_b13ad453-477c-4ed1-9b43-81f3345adfd6.jpg?v=1742397542","handle":"the-collection-snowboard-liquid","requires_shipping":true,"product_type":"snowboard","product_title":"The Collection Snowboard: Liquid","product_description":null,"variant_title":null,"variant_options":["Default Title"],"options_with_values":[{"name":"Title","value":"Default Title"}],"line_level_discount_allocations":[],"line_level_total_discount":0,"quantity_rule":{"min":1,"max":null,"increment":1},"has_components":false},{"id":49946351108432,"properties":{},"quantity":19,"variant_id":49946351108432,"key":"49946351108432:bd8260b81425c94a5e4aef9a8a3c13b1","title":"The Multi-managed Snowboard","price":62995,"original_price":62995,"presentment_price":629.95,"discounted_price":62995,"line_price":1196905,"original_line_price":1196905,"total_discount":0,"discounts":[],"sku":"sku-managed-1","grams":0,"vendor":"Multi-managed Vendor","taxable":true,"product_id":9819597799760,"product_has_only_default_variant":true,"gift_card":false,"final_price":62995,"final_line_price":1196905,"url":"\/products\/the-multi-managed-snowboard?variant=49946351108432","featured_image":{"aspect_ratio":1.0,"alt":"Top and bottom view of a snowboard. The top view shows an illustration with varied outlined shapes\n        in black. The bottom view shows a black box character with an H pointing, and surrounded by black outlined\n        illustrative elements.","height":1600,"url":"https:\/\/cdn.shopify.com\/s\/files\/1\/0887\/7283\/7712\/files\/Main_9129b69a-0c7b-4f66-b6cf-c4222f18028a.jpg?v=1742397542","width":1600},"image":"https:\/\/cdn.shopify.com\/s\/files\/1\/0887\/7283\/7712\/files\/Main_9129b69a-0c7b-4f66-b6cf-c4222f18028a.jpg?v=1742397542","handle":"the-multi-managed-snowboard","requires_shipping":true,"product_type":"snowboard","product_title":"The Multi-managed Snowboard","product_description":null,"variant_title":null,"variant_options":["Default Title"],"options_with_values":[{"name":"Title","value":"Default Title"}],"line_level_discount_allocations":[],"line_level_total_discount":0,"quantity_rule":{"min":1,"max":null,"increment":1},"has_components":false}],"requires_shipping":true,"currency":"GBP","items_subtotal_price":1946855,"cart_level_discount_applications":[],"discount_codes":[]}

*/


export interface IFeaturedImage {
  aspect_ratio: number;
  alt: string;
  height: number;
  url: string;
  width: number;
}

export interface IOptionsWithValues {
  name: string;
  value: string;
}

export interface IQuantityRule {
  min: number;
  max: number | null;
  increment: number;
}

export interface ICartItem {
  id: number;
  properties: Record<string, unknown>;
  quantity: number;
  variant_id: number;
  key: string;
  title: string;
  price: number;
  original_price: number;
  presentment_price: number;
  discounted_price: number;
  line_price: number;
  original_line_price: number;
  total_discount: number;
  discounts: unknown[];
  sku: string | null;
  grams: number;
  vendor: string;
  taxable: boolean;
  product_id: number;
  product_has_only_default_variant: boolean;
  gift_card: boolean;
  final_price: number;
  final_line_price: number;
  url: string;
  featured_image: IFeaturedImage;
  image: string;
  handle: string;
  requires_shipping: boolean;
  product_type: string;
  product_title: string;
  product_description: string | null;
  variant_title: string | null;
  variant_options: string[];
  options_with_values: IOptionsWithValues[];
  line_level_discount_allocations: unknown[];
  line_level_total_discount: number;
  quantity_rule: IQuantityRule;
  has_components: boolean;
}

export interface ICart {
  token: string;
  note: string;
  attributes: Record<string, unknown>;
  original_total_price: number;
  total_price: number;
  total_discount: number;
  total_weight: number;
  item_count: number;
  items: ICartItem[];
  requires_shipping: boolean;
  currency: string;
  items_subtotal_price: number;
  cart_level_discount_applications: unknown[];
  discount_codes: unknown[];
}