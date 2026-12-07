// Exemplo de periférico extra (stub). Vira M5.IR no firmware.
import { registerPeripheral } from '../core/peripherals.js';

registerPeripheral('IR', ({ log }) => ({
  send(code) { log(`[IR] envio simulado: ${code}`); },
}));
