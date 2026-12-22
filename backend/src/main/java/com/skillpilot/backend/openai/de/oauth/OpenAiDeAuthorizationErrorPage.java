package com.skillpilot.backend.openai.de.oauth;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpServletResponseWrapper;
import java.io.IOException;
import java.util.regex.Pattern;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.HtmlUtils;

/**
 * An authorization request the server cannot answer with a redirect ends in
 * {@code sendError(400)}, which Spring Boot shows as its Whitelabel page. A learner
 * sees this in the browser, for example after the consent page was sent a second
 * time, so the endpoint shows a page that says what happened and what to do.
 * Redirected errors, statuses other than 400 and responses that set their own
 * status are unchanged.
 */
final class OpenAiDeAuthorizationErrorPage extends OncePerRequestFilter {

    static final String TITLE = "Sign-in could not be completed";
    private static final Pattern ERROR_CODE = Pattern.compile("^\\[([a-z_]{1,64})]");

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !OpenAiDeOAuthConfiguration.AUTHORIZATION_ENDPOINT.equals(request.getRequestURI());
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        chain.doFilter(request, new HttpServletResponseWrapper(response) {
            @Override
            public void sendError(int status) throws IOException {
                sendError(status, null);
            }

            @Override
            public void sendError(int status, String message) throws IOException {
                if (status != HttpServletResponse.SC_BAD_REQUEST || isCommitted()) {
                    super.sendError(status, message);
                    return;
                }
                write(response, message);
            }
        });
    }

    private static void write(HttpServletResponse response, String message) throws IOException {
        response.resetBuffer();
        response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
        response.setContentType(MediaType.TEXT_HTML_VALUE);
        response.setCharacterEncoding("UTF-8");
        response.setHeader("Cache-Control", "no-store");
        response.setHeader("Content-Security-Policy", OpenAiDeOAuthMetadataController.contentSecurityPolicy("'none'"));
        response.setHeader("X-Content-Type-Options", "nosniff");
        response.getWriter().write(OpenAiDeOAuthMetadataController.pageHtml(TITLE, body(message)));
        response.flushBuffer();
    }

    static String body(String message) {
        var code = message == null ? null : ERROR_CODE.matcher(message);
        String reference = code != null && code.find()
                ? "<p>Error code: <code>" + HtmlUtils.htmlEscape(code.group(1)) + "</code></p>"
                : "";
        return "<p>SkillPilot could not complete this authorization. This happens when the authorization page "
                + "was sent a second time, has expired, or belongs to a sign-in that has already finished.</p>"
                + "<p>Close this page and start the connection again from ChatGPT. Nothing was changed in your "
                + "learning data.</p>"
                + reference;
    }
}
