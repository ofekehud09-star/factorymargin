function usable(quantity, rejects) {
  if (rejects >= quantity) throw new Error("Expected rejects must be lower than the quantity ordered.");
  return quantity - rejects;
}

function batch(total, quantity) {
  return { "Order or batch cost": total, "Usable units": quantity, "Cost per usable unit": total / quantity };
}

export const models = {
  landed(v) {
    const duty = v.base * v.rate / 100;
    return { ...batch(v.qty * v.price + v.freight + duty + v.fees, usable(v.qty, v.rejects)), "Estimated duty": duty };
  },
  compare(v) {
    const results = {};
    for (const supplier of ["a", "b"]) {
      const prefix = "Supplier " + supplier.toUpperCase();
      const order = Math.max(v[supplier + "minimum"], v.demand + v[supplier + "rejects"]);
      const good = usable(order, v[supplier + "rejects"]);
      const cash = order * v[supplier + "price"] + v[supplier + "fees"];
      Object.assign(results, {
        [prefix + " order quantity"]: order,
        [prefix + " order cash"]: cash,
        [prefix + " cost per usable unit"]: cash / good,
        [prefix + " surplus usable units"]: good - v.demand,
      });
    }
    return results;
  },
  margin(v) {
    if (v.sell <= 0) throw new Error("Net selling price must be greater than zero.");
    const profit = v.sell - v.cost;
    return { "Gross profit per unit": profit, "Gross margin (%)": profit / v.sell * 100,
      "Total gross profit": profit * v.volume, "Price at target margin": v.cost / (1 - v.target / 100) };
  },
  moq(v) {
    const order = Math.ceil(Math.max(v.demand, v.minimum) / v.pack) * v.pack;
    return { "Order quantity": order, "Order cash": order * v.price + v.fees,
      "Surplus units": order - v.demand, "Surplus product spend": (order - v.demand) * v.price };
  },
  cnc(v) {
    const good = usable(v.qty, v.rejects);
    return batch(v.setup + v.qty * (v.material + v.minutes / 60 * v.hour) + good * v.finish, good);
  },
  pcb(v) {
    return batch(v.setup + v.shipping + v.qty * (v.board + v.parts + v.assembly), usable(v.qty, v.rejects));
  },
};
