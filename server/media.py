"""Opt-in UART peripherals for instrumented firmware. No host file access."""


class ScratchCard:
    """A disposable 1 MiB block device, retained across guest resets."""

    sectors = 2048
    block_size = 512

    def __init__(self):
        self.data = {}

    def request(self, line):
        try:
            command, address, *args = line.split()
            if not address.isdigit() or len(address) > 4:
                return b"ERR"
            sector = int(address)
            if sector >= self.sectors:
                return b"ERR"
            if command == b"READ" and not args:
                block = self.data.get(sector, bytes(self.block_size))
                return b"DATA " + block.hex().encode("ascii")
            if command == b"WRITE" and len(args) == 1 and len(args[0]) == 2 * self.block_size:
                self.data[sector] = bytes.fromhex(args[0].decode("ascii"))
                return b"OK"
        except ValueError:
            pass
        return b"ERR"
