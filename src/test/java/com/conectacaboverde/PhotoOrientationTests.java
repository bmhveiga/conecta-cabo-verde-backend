package com.conectacaboverde;

import com.conectacaboverde.media.ImageProcessor;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.mock.web.MockMultipartFile;

import javax.imageio.ImageIO;
import java.awt.Color;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.*;

class PhotoOrientationTests {
    private final ImageProcessor processor = new ImageProcessor();

    /** 80x40, corners clockwise from top left: red, green, blue, white. */
    private static byte[] jpeg() throws Exception {
        var image = new BufferedImage(80, 40, BufferedImage.TYPE_INT_RGB);
        for (int y = 0; y < 40; y++) for (int x = 0; x < 80; x++)
            image.setRGB(x, y, (y < 20 ? x < 40 ? Color.RED : Color.GREEN : x < 40 ? Color.WHITE : Color.BLUE).getRGB());
        var bytes = new ByteArrayOutputStream();
        ImageIO.write(image, "jpeg", bytes);
        return bytes.toByteArray();
    }

    private static byte[] exif(int orientation, ByteOrder order) {
        return ByteBuffer.allocate(32).put("Exif\0\0".getBytes(StandardCharsets.US_ASCII))
                .put((order == ByteOrder.LITTLE_ENDIAN ? "II" : "MM").getBytes(StandardCharsets.US_ASCII)).order(order)
                .putShort((short) 42).putInt(8).putShort((short) 1)
                .putShort((short) 0x0112).putShort((short) 3).putInt(1).putShort((short) orientation).putShort((short) 0)
                .putInt(0).array();
    }

    private static byte[] tagged(byte[] jpeg, byte[] exif) {
        return ByteBuffer.allocate(jpeg.length + exif.length + 4).put(jpeg, 0, 2)
                .putShort((short) 0xFFE1).putShort((short) (exif.length + 2)).put(exif)
                .put(jpeg, 2, jpeg.length - 2).array();
    }

    private ImageProcessor.Processed process(byte[] bytes) {
        return processor.process(new MockMultipartFile("file", "phone.jpg", "image/jpeg", bytes));
    }

    private static String corners(byte[] bytes) throws Exception {
        var image = ImageIO.read(new ByteArrayInputStream(bytes));
        int w = image.getWidth(), h = image.getHeight();
        var result = new StringBuilder();
        for (int[] at : new int[][]{{8, 8}, {w - 9, 8}, {w - 9, h - 9}, {8, h - 9}}) {
            var c = new Color(image.getRGB(at[0], at[1]));
            boolean r = c.getRed() > 128, g = c.getGreen() > 128, b = c.getBlue() > 128;
            result.append(r && g && b ? 'W' : r ? 'R' : g ? 'G' : b ? 'B' : '?');
        }
        return result.toString();
    }

    // Expected corners, clockwise from top left, follow the EXIF definition of each orientation.
    @ParameterizedTest
    @CsvSource({"1,RGBW", "2,GRWB", "3,BWRG", "4,WBGR", "5,RWBG", "6,WRGB", "7,BGRW", "8,GBWR"})
    void photosAreStoredUpright(int orientation, String expected) throws Exception {
        for (var order : new ByteOrder[]{ByteOrder.BIG_ENDIAN, ByteOrder.LITTLE_ENDIAN}) {
            var result = process(tagged(jpeg(), exif(orientation, order)));
            assertEquals(expected, corners(result.full()));
            assertEquals(expected, corners(result.thumb()));
            assertEquals(orientation >= 5 ? 40 : 80, result.width());
            assertEquals(orientation >= 5 ? 80 : 40, result.height());
        }
    }

    @Test void missingOrDamagedMetadataKeepsThePhotoAsItIs() throws Exception {
        assertEquals("RGBW", corners(process(jpeg()).full()));
        assertEquals("RGBW", corners(process(tagged(jpeg(), exif(9, ByteOrder.BIG_ENDIAN))).full()));
        byte[] outOfBounds = exif(6, ByteOrder.BIG_ENDIAN);
        ByteBuffer.wrap(outOfBounds).putInt(10, Integer.MAX_VALUE - 4);
        assertEquals("RGBW", corners(process(tagged(jpeg(), outOfBounds)).full()));
        assertEquals("RGBW", corners(process(tagged(jpeg(), "Exif\0\0MM".getBytes(StandardCharsets.US_ASCII))).full()));
    }

    @Test void webpOrientationIsApplied() throws Exception {
        byte[] webp = java.util.Base64.getDecoder().decode("UklGRjoAAABXRUJQVlA4IC4AAADQAQCdASoIAAUAAUAmJaACdLoB+AADsAD+82mX/mwIGaH0wf+mkeNI8aR8poAA");
        byte[] exif = exif(6, ByteOrder.LITTLE_ENDIAN);
        // Extended container: VP8X header announcing EXIF, original image chunk, EXIF chunk.
        var file = ByteBuffer.allocate(webp.length + 18 + 8 + exif.length).order(ByteOrder.LITTLE_ENDIAN);
        file.put("RIFF".getBytes(StandardCharsets.US_ASCII)).putInt(file.capacity() - 8)
                .put("WEBPVP8X".getBytes(StandardCharsets.US_ASCII)).putInt(10).putInt(8)
                .put(new byte[]{7, 0, 0, 4, 0, 0}).put(webp, 12, webp.length - 12)
                .put("EXIF".getBytes(StandardCharsets.US_ASCII)).putInt(exif.length).put(exif);
        var result = process(file.array());
        assertEquals(5, result.width());
        assertEquals(8, result.height());
    }
}
