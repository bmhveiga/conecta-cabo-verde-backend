package com.conectacaboverde.media;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.ImageWriteParam;
import javax.imageio.stream.ImageInputStream;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.*;
import java.util.Locale;
import java.util.Set;

@Component
public class ImageProcessor {
    public static final long MAX_BYTES = 10 * 1024 * 1024;
    private static final long MAX_PIXELS = 24_000_000;
    public record Processed(byte[] full, byte[] thumb, String extension, String contentType, int width, int height) {}

    public Processed process(MultipartFile file) {
        if (file.isEmpty()) throw bad("Escolha uma imagem que não esteja vazia.");
        if (file.getSize() > MAX_BYTES)
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE, "As imagens devem ter até 10 MB.");
        BufferedImage decoded;
        int orientation;
        try (InputStream source = file.getInputStream();
             ImageInputStream input = ImageIO.createImageInputStream(source)) {
            if (input == null) throw bad("Imagem inválida.");
            var readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) throw bad("Escolha uma imagem JPEG, PNG ou WebP válida.");
            ImageReader reader = readers.next();
            try {
                String format = reader.getFormatName().toLowerCase(Locale.ROOT);
                if (!Set.of("jpeg", "jpg", "png", "webp").contains(format))
                    throw bad("Escolha uma imagem JPEG, PNG ou WebP.");
                reader.setInput(input, true, true);
                int width = reader.getWidth(0), height = reader.getHeight(0);
                if (width < 1 || height < 1 || width > 12000 || height > 12000 || (long) width * height > MAX_PIXELS)
                    throw bad("As dimensões da imagem são demasiado grandes (máximo de 24 megapíxeis).");
                decoded = reader.read(0);
                if (decoded == null) throw bad("Imagem inválida.");
                orientation = ExifOrientation.read(file.getBytes());
            } finally { reader.dispose(); }
        } catch (IOException | IllegalArgumentException ex) {
            throw bad("Não foi possível ler a imagem. Escolha um ficheiro JPEG, PNG ou WebP válido.");
        }
        // Turn the photo upright first, because the orientation tag is dropped with the rest of the metadata.
        // Re-encode pixels only: no uploaded filenames, EXIF, scripts or trailing bytes are retained.
        boolean alpha = decoded.getColorModel().hasAlpha();
        String extension = alpha ? "png" : "jpg";
        BufferedImage full = ExifOrientation.apply(resize(decoded, 1600, alpha), orientation);
        BufferedImage thumb = ExifOrientation.apply(resize(decoded, 480, alpha), orientation);
        try {
            return new Processed(encode(full, extension), encode(thumb, extension), extension,
                    alpha ? "image/png" : "image/jpeg", full.getWidth(), full.getHeight());
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Não foi possível otimizar a imagem.", ex);
        }
    }

    private BufferedImage resize(BufferedImage source, int bound, boolean alpha) {
        double scale = Math.min(1d, (double) bound / Math.max(source.getWidth(), source.getHeight()));
        BufferedImage result = new BufferedImage(Math.max(1, (int)Math.round(source.getWidth() * scale)),
                Math.max(1, (int)Math.round(source.getHeight() * scale)),
                alpha ? BufferedImage.TYPE_INT_ARGB : BufferedImage.TYPE_INT_RGB);
        Graphics2D graphics = result.createGraphics();
        try {
            graphics.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
            graphics.drawImage(source, 0, 0, result.getWidth(), result.getHeight(), null);
        } finally { graphics.dispose(); }
        return result;
    }

    private byte[] encode(BufferedImage image, String extension) throws IOException {
        var writer = ImageIO.getImageWritersByFormatName(extension).next();
        try (var bytes = new ByteArrayOutputStream(); var output = ImageIO.createImageOutputStream(bytes)) {
            writer.setOutput(output);
            var params = writer.getDefaultWriteParam();
            if (extension.equals("jpg")) {
                params.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
                params.setCompressionQuality(0.85f);
            }
            writer.write(null, new javax.imageio.IIOImage(image, null, null), params);
            output.flush();
            return bytes.toByteArray();
        } finally { writer.dispose(); }
    }

    private ResponseStatusException bad(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}
