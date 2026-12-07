// Expose an infrared stub as M5.IR.
import { registerPeripheral } from '../core/peripherals.js';

registerPeripheral('IR', ({ log }) => ({
  send(code) { log(`[IR] Simulated send: ${code}`); },
}));
