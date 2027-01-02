package com.skillpilot.backend.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletOutputStream;
import jakarta.servlet.WriteListener;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpServletResponseWrapper;
import java.io.IOException;
import java.util.Arrays;
import java.util.Collections;
import java.util.Locale;
import java.util.zip.GZIPOutputStream;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Compresses the curriculum data of the web app: the catalogs, the views of the courses, the files under
 * {@code /data}, the learning goal books and the pages of the lectures. The catalog of Mathematics has nine megabytes,
 * and no map can be drawn before it has arrived.
 *
 * <p>{@code server.compression} covers scripts, styles and vector images. It knows only content types, so JSON in its
 * list would also change the answers of the coach endpoints, of OAuth and of the saved learning record. This filter is
 * bound to addresses instead.
 *
 * <p>It lies outside {@link RequestLoggingFilter}, which reads the body as text.
 */
@Component
@Order(0)
public class CurriculumDataCompressionFilter extends OncePerRequestFilter {

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !HttpMethod.GET.matches(request.getMethod()) || !isCurriculumData(request.getRequestURI());
    }

    private static boolean isCurriculumData(String path) {
        return path.startsWith("/data/")
                || path.equals("/api/ui/landscapes")
                || path.startsWith("/api/ui/landscapes/")
                || path.startsWith("/api/ui/composition-views/")
                // The catalog of a learner's course: goals only, neither the identifier nor a result.
                || path.startsWith("/api/ui/learners/") && path.endsWith("/closure")
                // The parts of a learning goal book, up to half a megabyte each. Its pictures and PDFs are small already.
                || path.startsWith("/lernzielbuch/") && path.endsWith(".json")
                // The page of a lecture in one language. Its formulas make it half a megabyte long.
                || path.matches("/lectures/[^./]+/[^./]+/?");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        response.addHeader(HttpHeaders.VARY, HttpHeaders.ACCEPT_ENCODING);
        // A part of a file is named by the bytes of the uncompressed file, so it travels as it is.
        if (!acceptsGzip(request) || request.getHeader(HttpHeaders.RANGE) != null) {
            filterChain.doFilter(request, response);
            return;
        }

        GzipResponse compressed = new GzipResponse(response);
        try {
            filterChain.doFilter(request, compressed);
        } catch (IOException | ServletException | RuntimeException failure) {
            compressed.dropBody();
            throw failure;
        }
        compressed.finish();
    }

    private static boolean acceptsGzip(HttpServletRequest request) {
        return Collections.list(request.getHeaders(HttpHeaders.ACCEPT_ENCODING)).stream()
                .flatMap(value -> Arrays.stream(value.split(",")))
                .map(coding -> coding.replace(" ", "").toLowerCase(Locale.ROOT))
                .anyMatch(coding -> coding.startsWith("gzip") && !coding.matches("gzip;q=0(\\.0*)?"));
    }

    private static final class GzipResponse extends HttpServletResponseWrapper {

        private GzipStream stream;

        GzipResponse(HttpServletResponse response) {
            super(response);
        }

        @Override
        public ServletOutputStream getOutputStream() throws IOException {
            if (stream == null) {
                super.setHeader(HttpHeaders.CONTENT_ENCODING, "gzip");
                stream = new GzipStream(super.getOutputStream());
            }
            return stream;
        }

        void finish() throws IOException {
            if (stream != null) {
                stream.close();
            }
        }

        /** The container writes the error page past this filter, so that page is not compressed. */
        void dropBody() {
            if (stream != null && !isCommitted()) {
                stream = null;
                super.setHeader(HttpHeaders.CONTENT_ENCODING, null);
            }
        }

        @Override
        public void sendError(int status) throws IOException {
            dropBody();
            super.sendError(status);
        }

        @Override
        public void sendError(int status, String message) throws IOException {
            dropBody();
            super.sendError(status, message);
        }

        // An announced length is the length before compression.

        @Override
        public void setContentLength(int length) {
        }

        @Override
        public void setContentLengthLong(long length) {
        }

        @Override
        public void setHeader(String name, String value) {
            if (!HttpHeaders.CONTENT_LENGTH.equalsIgnoreCase(name)) {
                super.setHeader(name, value);
            }
        }

        @Override
        public void addHeader(String name, String value) {
            if (!HttpHeaders.CONTENT_LENGTH.equalsIgnoreCase(name)) {
                super.addHeader(name, value);
            }
        }
    }

    private static final class GzipStream extends ServletOutputStream {

        private final ServletOutputStream target;
        private final GZIPOutputStream gzip;

        GzipStream(ServletOutputStream target) throws IOException {
            this.target = target;
            this.gzip = new GZIPOutputStream(target, 8192);
        }

        @Override
        public void write(int value) throws IOException {
            gzip.write(value);
        }

        @Override
        public void write(byte[] bytes, int offset, int length) throws IOException {
            gzip.write(bytes, offset, length);
        }

        @Override
        public void flush() throws IOException {
            gzip.flush();
        }

        @Override
        public void close() throws IOException {
            gzip.close();
        }

        @Override
        public boolean isReady() {
            return target.isReady();
        }

        @Override
        public void setWriteListener(WriteListener listener) {
            target.setWriteListener(listener);
        }
    }
}
