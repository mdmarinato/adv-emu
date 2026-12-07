// Registro de periféricos extras. Adicione um arquivo em src/peripherals/
// e chame registerPeripheral(nome, factory). Ele vira M5.<nome> no firmware.
const registry = new Map();

export function registerPeripheral(name, factory) { registry.set(name, factory); }

export function buildPeripherals(ctx) {
  const extras = {};
  for (const [name, factory] of registry) extras[name] = factory(ctx);
  return extras;
}
