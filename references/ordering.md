# Ordering and checkout

Read before designing, and again before checking, any ordering flow: food, pickup, delivery, any cart and checkout.

Sources: Baymard Institute's checkout research and its 2026 food-ordering benchmark summary (the full benchmark is paywalled; only the free summary was read). Baymard is mostly Western e-commerce; check each line against the client's real customers (device, language, how and when they order).

## Check lines

1. **Every choice is visible before or on the item.** The customer can see sizes, meals, add-ons and their prices without guessing. Baymard: food sites often do not describe customisation options on the item page.
2. **Leave from any step.** Every screen has a visible way back that keeps the cart; Back and the browser's Back do the same thing.
3. **Reorder in two taps.** A returning customer can reach a past or usual order from the first screen. Baymard: repeat ordering is undersupported on most sites. (For example, a "reorder last" button.)
4. **Mark required and optional fields both.** Marking only optional fields made 32 % of Baymard's participants miss a required one.
5. **Say why each personal detail is asked.** Above all the phone number: 47 % of sites do not explain it and 68 % of shoppers are reluctant to give one. For example: "so we can call you when your order is ready" (wording for the owner to approve).
6. **No forced account.** Account creation, if any, comes after the order, not before it.
7. **Change pickup or delivery inside checkout,** without going back to the cart.
8. **The total is seen before the last tap,** with every fee named; nothing new appears after "Send".
9. **Nothing covers a field or its label** while typing: sticky bars, the keyboard, a cart strip. The lint in `tools/look.mjs` flags fixed bars over content at rest; check with the keyboard open on a real phone.
10. **After sending, the order screen says what happens next:** the code, the wait, where, how to ask (phone, chat or email), and how to order again.
11. **A picture on every item that can be ordered,** add-ons and drinks included (one per unique drink), unless the owner rules otherwise. Ask the owner early whether every item needs its own picture.

Report each line as passed, failed (where) or not checked. A line that needs a real phone goes on the "needs your phone" list of the hand-over.
