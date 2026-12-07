"""Prepare an ESP32-S3 flash image from a Cardputer ADV application or full image."""

from dataclasses import dataclass
import hashlib
from pathlib import Path
import struct

FLASH_SIZE = 8 * 1024 * 1024
PARTITION_OFFSET = 0x8000
PARTITION_SIZE = 0x1000
PARTITION = struct.Struct("<HBBII16sI")
APP_DESCRIPTION = b"\x32\x54\xcd\xab"


class ImageError(ValueError):
    """The input cannot be used with this flash layout."""


@dataclass(frozen=True)
class Partition:
    kind: int
    subtype: int
    offset: int
    size: int


def partitions(table):
    found = []
    for magic, kind, subtype, offset, size, _, _ in PARTITION.iter_unpack(
        table[:len(table) // PARTITION.size * PARTITION.size]
    ):
        if magic in (0xEBEB, 0xFFFF):
            break
        if magic != 0x50AA:
            raise ImageError("Invalid ESP32 partition table.")
        if offset < PARTITION_OFFSET + PARTITION_SIZE or size < 1 or offset + size > FLASH_SIZE:
            raise ImageError("A partition lies outside the Cardputer ADV flash.")
        if any(offset < part.offset + part.size and part.offset < offset + size for part in found):
            raise ImageError("Partitions overlap.")
        if kind == 0 and offset % 0x10000:
            raise ImageError("Application partition is not aligned.")
        found.append(Partition(kind, subtype, offset, size))
    return found


def flash_capacity(bootloader):
    declared = {2: 4 * 1024 * 1024, 3: FLASH_SIZE}.get(bootloader[3] >> 4)
    if declared is None:
        raise ImageError("This runner supports 4 MiB and 8 MiB ESP32-S3 flash layouts.")
    return declared


def select_app(entries):
    for subtype in (0, 0x10):  # Factory, then OTA slot 0 on a fresh flash.
        match = next((part for part in entries if part.kind == 0 and part.subtype == subtype), None)
        if match:
            return match
    raise ImageError("The profile needs a factory or OTA slot 0 application partition.")


def check_s3(image):
    if len(image) < 24 or image[0] != 0xE9 or image[1] not in range(1, 17):
        raise ImageError("Expected an ESP32-S3 image with a valid image header.")
    if int.from_bytes(image[12:14], "little") != 9:
        raise ImageError("This firmware targets a different chip. Select an ESP32-S3 binary.")


def check_app(image):
    check_s3(image)
    if image[32:36] != APP_DESCRIPTION:
        raise ImageError("Expected an application binary. Select Full flash for a merged image.")
    offset = 24
    expected_checksum = 0xEF
    for _ in range(image[1]):
        if offset + 8 > len(image):
            raise ImageError("Application segment header is truncated.")
        length = int.from_bytes(image[offset + 4:offset + 8], "little")
        start = offset + 8
        offset = start + length
        if offset > len(image):
            raise ImageError("Application segment is truncated.")
        for byte in memoryview(image)[start:offset]:
            expected_checksum ^= byte
    offset |= 15
    if offset >= len(image) or image[offset] != expected_checksum:
        raise ImageError("Application checksum is invalid.")
    if image[23]:
        if hashlib.sha256(memoryview(image)[:offset + 1]).digest() != image[offset + 1:offset + 33]:
            raise ImageError("Application validation hash is invalid.")


@dataclass(frozen=True)
class Profile:
    bootloader: bytes
    table: bytes
    app: Partition
    capacity: int

    @classmethod
    def read(cls, directory: Path):
        bootloader = (directory / "bootloader.bin").read_bytes()
        table = (directory / "partitions.bin").read_bytes()
        if len(bootloader) > PARTITION_OFFSET or not 32 <= len(table) <= PARTITION_SIZE:
            raise ImageError("Flash profile bootloader or partition table is too large or missing.")
        check_s3(bootloader)
        if bootloader[32:36] == APP_DESCRIPTION:
            raise ImageError("bootloader.bin contains an application image.")
        capacity = flash_capacity(bootloader)
        entries = partitions(table)
        if any(part.offset + part.size > capacity for part in entries):
            raise ImageError("A partition exceeds the profile's flash capacity.")
        return cls(bootloader, table, select_app(entries), capacity)


def build_flash(image: bytes, kind: str, profile: Profile | None):
    if not image or len(image) > FLASH_SIZE:
        raise ImageError("Firmware must fit in the Cardputer ADV's 8 MiB flash.")
    if kind == "flash":
        check_s3(image)
        entries = partitions(image[PARTITION_OFFSET:PARTITION_OFFSET + PARTITION_SIZE])
        capacity = FLASH_SIZE if len(image) > 4 * 1024 * 1024 else flash_capacity(image)
        if any(part.offset + part.size > capacity for part in entries):
            raise ImageError("A partition exceeds the image's flash capacity.")
        applications = [p for p in entries if p.kind == 0 and image[p.offset:p.offset + 1] == b"\xe9"]
        if not applications:
            raise ImageError("Merged flash image needs a partition table and an application.")
        for app in applications:
            check_app(image[app.offset:app.offset + app.size])
        flash = bytearray(b"\xff") * capacity
        flash[:len(image)] = image
        return flash
    if kind != "app":
        raise ImageError("Choose Application or Full flash.")
    check_app(image)
    if profile is None:
        raise ImageError("Application mode needs a flash profile. Start the service with --profile.")
    if len(image) > profile.app.size:
        raise ImageError("Application does not fit the profile's application partition.")
    flash = bytearray(b"\xff") * profile.capacity
    flash[:len(profile.bootloader)] = profile.bootloader
    flash[PARTITION_OFFSET:PARTITION_OFFSET + len(profile.table)] = profile.table
    flash[profile.app.offset:profile.app.offset + len(image)] = image
    return flash
