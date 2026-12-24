package com.conectacaboverde.media;

import java.awt.image.BufferedImage;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;

/**
 * Phones usually store the sensor image unrotated and record how it was held in the EXIF orientation tag (1-8).
 * Only that tag is read; missing or damaged metadata means "already upright".
 */
final class ExifOrientation {
    private static final int UPRIGHT = 1;
    private ExifOrientation() {}

    static int read(byte[] file) {
        try {
            if (file.length > 4 && (file[0] & 0xFF) == 0xFF && (file[1] & 0xFF) == 0xD8) return jpeg(file);
            if (file.length > 12 && ascii(file, 0, "RIFF") && ascii(file, 8, "WEBP")) return webp(file);
        } catch (IndexOutOfBoundsException | IllegalArgumentException ignored) { }
        return UPRIGHT;
    }

    private static int jpeg(byte[] file) {
        var data = ByteBuffer.wrap(file);
        for (int at = 2; at + 4 <= file.length && (file[at] & 0xFF) == 0xFF; ) {
            int marker = file[at + 1] & 0xFF;
            if (marker == 0xFF) { at++; continue; } // Fill byte.
            if (marker == 0xDA || marker == 0xD9) break; // Pixel data or end of image.
            int length = data.getShort(at + 2) & 0xFFFF;
            if (length < 2) break;
            if (marker == 0xE1 && length >= 8 && ascii(file, at + 4, "Exif\0\0")) return tiff(file, at + 10, length - 8);
            at += 2 + length;
        }
        return UPRIGHT;
    }

    private static int webp(byte[] file) {
        var data = ByteBuffer.wrap(file).order(ByteOrder.LITTLE_ENDIAN);
        for (int at = 12; at + 8 <= file.length; ) {
            int length = data.getInt(at + 4);
            if (length < 0 || length > file.length - at - 8) break;
            if (ascii(file, at, "EXIF")) {
                int prefix = length >= 6 && ascii(file, at + 8, "Exif\0\0") ? 6 : 0;
                return tiff(file, at + 8 + prefix, length - prefix);
            }
            at += 8 + length + (length & 1);
        }
        return UPRIGHT;
    }

    private static int tiff(byte[] file, int offset, int length) {
        var data = ByteBuffer.wrap(file, offset, length).slice();
        data.order(data.get(0) == 'I' ? ByteOrder.LITTLE_ENDIAN : ByteOrder.BIG_ENDIAN);
        if (data.getShort(2) != 42) return UPRIGHT;
        int directory = data.getInt(4), entries = data.getShort(directory) & 0xFFFF;
        for (int i = 0; i < entries; i++) {
            int entry = directory + 2 + i * 12;
            if ((data.getShort(entry) & 0xFFFF) != 0x0112) continue;
            int value = data.getShort(entry + 8);
            return value >= 1 && value <= 8 ? value : UPRIGHT;
        }
        return UPRIGHT;
    }

    private static boolean ascii(byte[] file, int at, String expected) {
        byte[] bytes = expected.getBytes(StandardCharsets.US_ASCII);
        return at + bytes.length <= file.length
                && java.util.Arrays.equals(file, at, at + bytes.length, bytes, 0, bytes.length);
    }

    static BufferedImage apply(BufferedImage source, int orientation) {
        if (orientation == UPRIGHT) return source;
        int w = source.getWidth(), h = source.getHeight();
        boolean sideways = orientation >= 5;
        var result = new BufferedImage(sideways ? h : w, sideways ? w : h, source.getType());
        for (int y = 0; y < result.getHeight(); y++) for (int x = 0; x < result.getWidth(); x++)
            result.setRGB(x, y, switch (orientation) {
                case 2 -> source.getRGB(w - 1 - x, y);
                case 3 -> source.getRGB(w - 1 - x, h - 1 - y);
                case 4 -> source.getRGB(x, h - 1 - y);
                case 5 -> source.getRGB(y, x);
                case 6 -> source.getRGB(y, h - 1 - x);
                case 7 -> source.getRGB(w - 1 - y, h - 1 - x);
                default -> source.getRGB(w - 1 - y, x);
            });
        return result;
    }
}
