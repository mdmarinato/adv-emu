// Register an extra peripheral from src/peripherals/ with
// registerPeripheral(name, factory) to expose it as M5.<name>.
const registry = new Map();

export function registerPeripheral(name, factory) { registry.set(name, factory); }

export function buildPeripherals(ctx) {
  const extras = {};
  for (const [name, factory] of registry) extras[name] = factory(ctx);
  return extras;
}
