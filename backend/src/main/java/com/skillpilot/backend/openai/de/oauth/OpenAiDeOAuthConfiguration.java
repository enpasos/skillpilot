package com.skillpilot.backend.openai.de.oauth;

import com.skillpilot.backend.oauth.ProviderScopedOAuth2AuthorizationService;
import com.skillpilot.backend.oauth.AuthenticatedClientPolicy;
import com.skillpilot.backend.oauth.AuthenticatedClientPolicyConfiguration;
import com.skillpilot.backend.oauth.JdbcOAuthClientAssertionReplayStore;
import com.skillpilot.backend.oauth.OAuthProfileDiagnosticsFilter;
import com.skillpilot.backend.oauth.OAuthAuthorizationCodeExchangeGuard;
import com.skillpilot.backend.oauth.OAuthTokenRevocationBoundary;
import com.skillpilot.backend.openai.de.OpenAiDeProperties;
import com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1PublicContractValidation;
import com.skillpilot.backend.openai.mcp.de.v1.OpenAiDeV1ContractMetadata;
import com.skillpilot.backend.openai.de.OpenAiDeSecureModeValidation;
import com.skillpilot.backend.openai.de.observability.OpenAiDeOperationalTelemetry;
import com.skillpilot.backend.openai.nativev1.oauth.OpenAiNativeCimdValidator;
import com.skillpilot.backend.openai.nativev1.oauth.OpenAiNativeAuthorizationValidator;
import com.skillpilot.backend.openai.nativev1.oauth.OpenAiNativeClientRequestFilter;
import com.skillpilot.backend.openai.nativev1.oauth.OpenAiNativeRefreshTokenFamilies;
import com.skillpilot.backend.openai.nativev1.oauth.OpenAiNativeFamilyAuthorizationService;
import com.skillpilot.backend.openai.nativev1.oauth.OpenAiNativeFamilyRefreshAuthenticationProvider;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.time.Duration;
import java.time.Clock;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.List;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.function.Supplier;
import org.springframework.beans.factory.InitializingBean;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcOperations;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.core.AuthorizationGrantType;
import org.springframework.security.oauth2.core.ClientAuthenticationMethod;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.server.authorization.authentication.JwtClientAssertionAuthenticationProvider;
import org.springframework.security.oauth2.server.authorization.JdbcOAuth2AuthorizationConsentService;
import org.springframework.security.oauth2.server.authorization.JdbcOAuth2AuthorizationService;
import org.springframework.security.oauth2.server.authorization.OAuth2AuthorizationConsentService;
import org.springframework.security.oauth2.server.authorization.OAuth2AuthorizationService;
import org.springframework.security.oauth2.server.authorization.client.JdbcRegisteredClientRepository;
import org.springframework.security.oauth2.server.authorization.client.RegisteredClient;
import org.springframework.security.oauth2.server.authorization.client.RegisteredClientRepository;
import org.springframework.security.oauth2.server.authorization.settings.AuthorizationServerSettings;
import org.springframework.security.oauth2.server.authorization.settings.ClientSettings;
import org.springframework.security.oauth2.server.authorization.settings.OAuth2TokenFormat;
import org.springframework.security.oauth2.server.authorization.settings.TokenSettings;
import org.springframework.security.oauth2.server.authorization.token.DelegatingOAuth2TokenGenerator;
import org.springframework.security.oauth2.server.authorization.token.OAuth2AccessTokenGenerator;
import org.springframework.security.oauth2.server.authorization.token.OAuth2TokenGenerator;
import org.springframework.security.oauth2.server.resource.introspection.OpaqueTokenIntrospector;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.LoginUrlAuthenticationEntryPoint;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.util.matcher.RequestMatcher;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

@Configuration(proxyBeanMethods = false)
@org.springframework.scheduling.annotation.EnableScheduling
@Import(AuthenticatedClientPolicyConfiguration.class)
@ConditionalOnProperty(
        name = {"skillpilot.openai.coach.v1.enabled", "skillpilot.openai.coach.v1.oauth.enabled"},
        havingValue = "true")
public class OpenAiDeOAuthConfiguration {

    public static final String READ_SCOPE = "skillpilot.openai.v1.read";
    public static final String WRITE_SCOPE = "skillpilot.openai.v1.write";
    public static final String OFFLINE_SCOPE = "offline_access";
    public static final String CLIENT_AUTH_NONE = "none";
    public static final String CLIENT_AUTH_CLIENT_SECRET_BASIC = "client_secret_basic";
    public static final String CLIENT_AUTH_PRIVATE_KEY_JWT = "private_key_jwt";
    static final String CLIENT_POLICY_SETTING = "skillpilot.oauth.client-policy";
    private static final PasswordEncoder CLIENT_SECRET_PASSWORD_ENCODER =
            PasswordEncoderFactories.createDelegatingPasswordEncoder();

    public static final String AUTHORIZATION_ENDPOINT = "/api/openai/v1/oauth2/authorize";
    public static final String TOKEN_ENDPOINT = "/api/openai/v1/oauth2/token";
    public static final String REVOCATION_ENDPOINT = "/api/openai/v1/oauth2/revoke";
    public static final String INTROSPECTION_ENDPOINT = "/api/openai/v1/oauth2/introspect";
    public static final String CONSENT_ENDPOINT = "/api/openai/v1/oauth/consent";
    public static final String CONNECT_REQUIRED_ENDPOINT = "/api/openai/v1/oauth/connect-required";
    public static final String ISSUER_PATH = "/api/openai/v1";

    @Bean
    RegisteredClientRepository openAiDeRegisteredClientRepository(
            JdbcOperations jdbcOperations,
            OpenAiDeProperties properties,
            @Qualifier(OpenAiDeCimdMetadataGate.PRIMARY_BEAN_NAME) ObjectProvider<OpenAiDeCimdMetadataGate> metadataGateProvider,
            @Qualifier(OpenAiDeCimdMetadataGate.PORTAL_BEAN_NAME) ObjectProvider<OpenAiDeCimdMetadataGate> portalGateProvider) {
        var gates = new HashMap<String, OpenAiDeCimdMetadataGate>();
        if (isPrivateKeyJwt(properties)) {
            gates.put(properties.getOauth().getClientId().trim(), metadataGateProvider.getObject());
        }
        if (properties.getOauth().getPortalCimd().isEnabled()) {
            var portal = OpenAiDeClientProfiles.portalConfiguration(properties);
            gates.put(portal.getOauth().getClientId().trim(), portalGateProvider.getObject());
        }
        return new OpenAiDeRegisteredClientRepository(
                new JdbcRegisteredClientRepository(jdbcOperations),
                properties, clientId -> {
                    var gate = gates.get(clientId);
                    return gate != null && gate.isReady();
                });
    }

    @Bean
    OAuth2AuthorizationService openAiDeAuthorizationService(
            JdbcOperations jdbcOperations,
            @Qualifier("openAiDeRegisteredClientRepository") RegisteredClientRepository registeredClients,
            OpenAiDeProperties properties,
            AuthenticatedClientPolicy policy,
            ObjectProvider<OpenAiNativeRefreshTokenFamilies> nativeFamilies) {
        var profiles = OpenAiDeClientProfiles.configurations(properties).stream()
                .map(value -> new AuthenticatedClientPolicy.Profile(OpenAiDeClientProfiles.primaryProfileId(value),
                        policyFingerprint(value), normalizedClientAuthenticationMethod(value), isClientSecretBasic(value)))
                .toList();
        var profileIds = OpenAiDeClientProfiles.profileIdsByClient(properties);
        OAuth2AuthorizationService protectedService = policy.protectProfiles(new ProviderScopedOAuth2AuthorizationService(
                new JdbcOAuth2AuthorizationService(
                        jdbcOperations,
                        new JdbcRegisteredClientRepository(jdbcOperations)),
                registeredClients), "openai", profiles, registeredId -> {
                    var client = registeredClients.findById(registeredId);
                    if (client == null) return null;
                    return profileIds.get(client.getClientId());
                });
        return properties.getOauth().getNativeCimd().isEnabled()
                ? new OpenAiNativeFamilyAuthorizationService(protectedService, registeredClients, nativeFamilies.getObject(),
                        properties.getOauth().getNativeCimd().getClientId())
                : protectedService;
    }

    @Bean
    @ConditionalOnProperty(name = "skillpilot.openai.coach.v1.oauth.native-cimd.enabled", havingValue = "true")
    @ConditionalOnMissingBean(OpenAiNativeCimdValidator.class)
    OpenAiNativeCimdValidator openAiNativeCimdValidator(OpenAiDeProperties properties, ObjectMapper mapper) {
        // Validate the exact resource-derived identity before any remote retrieval.
        OpenAiDeClientProfiles.configurations(properties);
        return OpenAiNativeCimdValidator.production(properties.getOauth().getNativeCimd().getClientId(), mapper);
    }

    @Bean
    @ConditionalOnProperty(name = "skillpilot.openai.coach.v1.oauth.native-cimd.enabled", havingValue = "true")
    OpenAiNativeRefreshTokenFamilies openAiNativeRefreshTokenFamilies(JdbcOperations jdbc, PlatformTransactionManager manager) {
        return new OpenAiNativeRefreshTokenFamilies(jdbc, manager);
    }

    @Bean
    OAuth2AuthorizationConsentService openAiDeAuthorizationConsentService(
            JdbcOperations jdbcOperations,
            @Qualifier("openAiDeRegisteredClientRepository") RegisteredClientRepository registeredClients) {
        return new JdbcOAuth2AuthorizationConsentService(jdbcOperations, registeredClients);
    }

    @Bean
    AuthorizationServerSettings openAiDeAuthorizationServerSettings(
            @Value("${skillpilot.public-base-url:https://skillpilot.com}") String publicBaseUrl) {
        requireHttpsOrigin(publicBaseUrl, "OpenAI Coach V1 public base URL");
        return AuthorizationServerSettings.builder()
                .issuer(stripTrailingSlash(publicBaseUrl) + ISSUER_PATH)
                .authorizationEndpoint(AUTHORIZATION_ENDPOINT)
                .tokenEndpoint(TOKEN_ENDPOINT)
                .tokenRevocationEndpoint(REVOCATION_ENDPOINT)
                .tokenIntrospectionEndpoint(INTROSPECTION_ENDPOINT)
                .build();
    }

    @Bean
    OpenAiDeOAuthLegacyClientCutover openAiDeOAuthLegacyClientCutover(
            JdbcOperations jdbcOperations,
            PlatformTransactionManager transactionManager) {
        return new OpenAiDeOAuthLegacyClientCutover(
                jdbcOperations,
                new TransactionTemplate(transactionManager));
    }

    @Bean
    OpenAiDeCimdMetadataValidator.MetadataRetriever openAiDeClientDocumentRetriever() {
        return new OpenAiDeTrustedJsonRetriever();
    }

    @Bean
    OpenAiDeCimdMetadataValidator openAiDeCimdMetadataValidator(ObjectMapper objectMapper,
            OpenAiDeCimdMetadataValidator.MetadataRetriever retriever) {
        return new OpenAiDeCimdMetadataValidator(objectMapper, retriever);
    }

    @Bean(name = OpenAiDeCimdMetadataGate.PRIMARY_BEAN_NAME, destroyMethod = "close")
    @ConditionalOnProperty(name = "skillpilot.openai.coach.v1.oauth.client-authentication-method", havingValue = CLIENT_AUTH_PRIVATE_KEY_JWT)
    OpenAiDeCimdMetadataGate openAiDeCimdMetadataGate(OpenAiDeProperties properties, OpenAiDeCimdMetadataValidator validator) {
        return new OpenAiDeCimdMetadataGate(() -> validator.validate(properties));
    }

    @Bean(name = OpenAiDeCimdMetadataGate.PORTAL_BEAN_NAME, destroyMethod = "close")
    @ConditionalOnProperty(name = "skillpilot.openai.coach.v1.oauth.portal-cimd.enabled", havingValue = "true")
    OpenAiDeCimdMetadataGate openAiDePortalCimdMetadataGate(
            OpenAiDeProperties properties, OpenAiDeCimdMetadataValidator validator) {
        var portal = OpenAiDeClientProfiles.portalConfiguration(properties);
        return new OpenAiDeCimdMetadataGate(OpenAiDeClientProfiles.PORTAL_CIMD_JWT, () -> validator.validate(portal));
    }

    @Bean("openAiDeClientRegistrationInitializer")
    InitializingBean configureOpenAiDeClientRegistrations(
            @Qualifier("openAiDeRegisteredClientRepository") RegisteredClientRepository registeredClients,
            OpenAiDeProperties properties,
            OpenAiDeOAuthLegacyClientCutover legacyClientCutover,
            AuthenticatedClientPolicy policy,
            @Qualifier("openAiDeAuthorizationServerSettings") AuthorizationServerSettings serverSettings,
            @Qualifier(OpenAiDeCimdMetadataGate.PRIMARY_BEAN_NAME) ObjectProvider<OpenAiDeCimdMetadataGate> metadataGateProvider,
            @Qualifier(OpenAiDeCimdMetadataGate.PORTAL_BEAN_NAME) ObjectProvider<OpenAiDeCimdMetadataGate> portalGateProvider) {
        return initializeClientRegistrations(registeredClients, properties, legacyClientCutover, policy, serverSettings,
                metadataGateProvider::getObject, portalGateProvider::getObject);
    }

    InitializingBean openAiDeClientRegistrationInitializer(
            @Qualifier("openAiDeRegisteredClientRepository") RegisteredClientRepository registeredClients,
            OpenAiDeProperties properties,
            OpenAiDeOAuthLegacyClientCutover legacyClientCutover,
            OpenAiDeCimdMetadataValidator cimdMetadataValidator,
            AuthenticatedClientPolicy policy,
            @Qualifier("openAiDeAuthorizationServerSettings") AuthorizationServerSettings serverSettings,
            ObjectProvider<OpenAiDeCimdMetadataGate> metadataGateProvider) {
        return initializeClientRegistrations(registeredClients, properties, legacyClientCutover, policy, serverSettings,
                metadataGateProvider::getObject, () -> {
                    throw new IllegalStateException("Portal CIMD requires its own metadata gate.");
                });
    }

    private InitializingBean initializeClientRegistrations(
            RegisteredClientRepository registeredClients,
            OpenAiDeProperties properties,
            OpenAiDeOAuthLegacyClientCutover legacyClientCutover,
            AuthenticatedClientPolicy policy,
            AuthorizationServerSettings serverSettings,
            Supplier<OpenAiDeCimdMetadataGate> primaryGate,
            Supplier<OpenAiDeCimdMetadataGate> portalGate) {
        return () -> {
            var profiles = OpenAiDeClientProfiles.configurations(properties);
            policy.assertCompatible();
            for (var profile : profiles) {
                validateAuthenticatedSettings(profile, isPrivateKeyJwt(profile), serverSettings.getIssuer());
                validateSettings(profile);
                policy.assertProfileAvailable("openai", new AuthenticatedClientPolicy.Profile(
                        OpenAiDeClientProfiles.primaryProfileId(profile), policyFingerprint(profile),
                        normalizedClientAuthenticationMethod(profile), isClientSecretBasic(profile)));
            }
            if (isPrivateKeyJwt(properties)) {
                primaryGate.get().initialRefresh();
            }
            if (properties.getOauth().getPortalCimd().isEnabled()) {
                portalGate.get().initialRefresh();
            }
            legacyClientCutover.execute(properties, isPrivateKeyJwt(properties));
            for (var profile : profiles) {
                registerConfiguredClient(registeredClients, profile);
                assertSecureClientRegistration(registeredClients, profile);
            }
        };
    }

    InitializingBean registerOpenAiDeClient(
            RegisteredClientRepository registeredClients,
            OpenAiDeProperties properties) {
        return () -> {
            validateSettings(properties);
            registerConfiguredClient(registeredClients, properties);
            assertSecureClientRegistration(registeredClients, properties);
        };
    }

    private static void registerConfiguredClient(
            RegisteredClientRepository registeredClients,
            OpenAiDeProperties properties) {
        String clientId = properties.getOauth().getClientId().trim();
        RegisteredClient existing = registeredClients instanceof OpenAiDeRegisteredClientRepository repository
                ? repository.findForRegistration(clientId) : registeredClients.findByClientId(clientId);
        if (existing != null && !Set.of(clientAuthenticationMethod(properties)).equals(existing.getClientAuthenticationMethods())) {
            throw new IllegalStateException("Changing authentication method under an existing OpenAI client identity is forbidden; register a distinct profile identity.");
        }
        if (existing != null && isClientSecretBasic(properties)
                && existing.getClientSettings().getSetting(CLIENT_POLICY_SETTING) == null
                && (!Set.of(READ_SCOPE, WRITE_SCOPE, OFFLINE_SCOPE).equals(existing.getScopes())
                    || !existing.getClientSettings().isRequireProofKey()
                    || !existing.getClientSettings().isRequireAuthorizationConsent()
                    || !Set.of(AuthorizationGrantType.AUTHORIZATION_CODE, AuthorizationGrantType.REFRESH_TOKEN)
                            .equals(existing.getAuthorizationGrantTypes())
                    || !Set.copyOf(properties.getOauth().getRedirectUris()).equals(existing.getRedirectUris())
                    || existing.getTokenSettings().isReuseRefreshTokens()
                    || !OAuth2TokenFormat.REFERENCE.equals(existing.getTokenSettings().getAccessTokenFormat())
                    || !clientSecretMatches(existing, properties))) {
            throw new IllegalStateException("An unprofiled Basic registration must already match the trusted OpenAI connection before its existing grants can be retained.");
        }
        RegisteredClient.Builder clientBuilder = existing == null
                ? RegisteredClient.withId(UUID.randomUUID().toString())
                : RegisteredClient.from(existing);
        Duration accessTtl = properties.getOauth().getAccessTokenTtl();
        Duration refreshTtl = properties.getOauth().getRefreshTokenTtl();
        boolean privateKeyJwt = isPrivateKeyJwt(properties);
        boolean clientSecretBasic = isClientSecretBasic(properties);
        ClientAuthenticationMethod clientAuthenticationMethod =
                clientAuthenticationMethod(properties);
        ClientSettings.Builder clientSettings = ClientSettings.builder()
                .requireProofKey(true)
                .requireAuthorizationConsent(true)
                .setting(CLIENT_POLICY_SETTING, policyFingerprint(properties));
        if (privateKeyJwt) {
            clientSettings
                    .jwkSetUrl(properties.getOauth().getClientJwkSetUri().trim())
                    .tokenEndpointAuthenticationSigningAlgorithm(
                            clientAssertionSigningAlgorithm(properties));
        }
        RegisteredClient client = clientBuilder
                .clientId(clientId)
                .clientSecret(clientSecretBasic
                        ? encodedClientSecret(existing, properties.getOauth().getClientSecret())
                        : null)
                .clientName("ChatGPT / SkillPilot Coach")
                .clientAuthenticationMethods(methods -> {
                    methods.clear();
                    methods.add(clientAuthenticationMethod);
                })
                .authorizationGrantTypes(grants -> {
                    grants.clear();
                    grants.add(AuthorizationGrantType.AUTHORIZATION_CODE);
                    grants.add(AuthorizationGrantType.REFRESH_TOKEN);
                })
                .redirectUris(redirectUris -> {
                    redirectUris.clear();
                    properties.getOauth().getRedirectUris().stream()
                            .map(String::trim)
                            .forEach(redirectUris::add);
                })
                .scopes(scopes -> {
                    scopes.clear();
                    scopes.add(READ_SCOPE);
                    scopes.add(WRITE_SCOPE);
                    scopes.add(OFFLINE_SCOPE);
                })
                .clientSettings(clientSettings.build())
                .tokenSettings(TokenSettings.builder()
                        .accessTokenFormat(OAuth2TokenFormat.REFERENCE)
                        .accessTokenTimeToLive(accessTtl)
                        .refreshTokenTimeToLive(refreshTtl)
                        .reuseRefreshTokens(false)
                        .build())
                .build();
        registeredClients.save(client);
    }

    static void assertSecureClientRegistration(
            RegisteredClientRepository registeredClients,
            OpenAiDeProperties properties) {
        boolean privateKeyJwt = isPrivateKeyJwt(properties);
        Set<ClientAuthenticationMethod> expectedAuthenticationMethods =
                Set.of(clientAuthenticationMethod(properties));
        Set<String> expectedRedirectUris = properties.getOauth().getRedirectUris().stream()
                .map(String::trim)
                .collect(java.util.stream.Collectors.toUnmodifiableSet());
        Set<AuthorizationGrantType> expectedGrantTypes = Set.of(
                AuthorizationGrantType.AUTHORIZATION_CODE,
                AuthorizationGrantType.REFRESH_TOKEN);
        Set<String> expectedScopes = Set.of(READ_SCOPE, WRITE_SCOPE, OFFLINE_SCOPE);
        String expectedJwkSetUrl =
                privateKeyJwt ? properties.getOauth().getClientJwkSetUri().trim() : null;
        SignatureAlgorithm expectedSigningAlgorithm =
                privateKeyJwt ? clientAssertionSigningAlgorithm(properties) : null;
        RegisteredClient persisted = registeredClients instanceof OpenAiDeRegisteredClientRepository repository
                ? repository.findForRegistration(properties.getOauth().getClientId().trim())
                : registeredClients.findByClientId(properties.getOauth().getClientId().trim());
        if (persisted == null
                || !expectedAuthenticationMethods.equals(persisted.getClientAuthenticationMethods())
                || !clientSecretMatches(persisted, properties)
                || !expectedRedirectUris.equals(persisted.getRedirectUris())
                || !expectedGrantTypes.equals(persisted.getAuthorizationGrantTypes())
                || !expectedScopes.equals(persisted.getScopes())
                || !persisted.getClientSettings().isRequireProofKey()
                || !persisted.getClientSettings().isRequireAuthorizationConsent()
                || !Objects.equals(
                        expectedJwkSetUrl,
                        persisted.getClientSettings().getJwkSetUrl())
                || !Objects.equals(
                        expectedSigningAlgorithm,
                        persisted.getClientSettings()
                                .getTokenEndpointAuthenticationSigningAlgorithm())
                || !Objects.equals(policyFingerprint(properties),
                        persisted.getClientSettings().getSetting(CLIENT_POLICY_SETTING))
                || !OAuth2TokenFormat.REFERENCE.equals(
                        persisted.getTokenSettings().getAccessTokenFormat())
                || !properties.getOauth().getAccessTokenTtl().equals(
                        persisted.getTokenSettings().getAccessTokenTimeToLive())
                || !properties.getOauth().getRefreshTokenTtl().equals(
                        persisted.getTokenSettings().getRefreshTokenTimeToLive())
                || persisted.getTokenSettings().isReuseRefreshTokens()) {
            throw new IllegalStateException(
                    "OpenAI Coach V1 secure startup refused because the configured OAuth client registration does not exactly match the required authentication method, callbacks, PKCE, consent, grants, scopes, key binding, and token policy.");
        }
    }

    @Bean
    SecurityContextRepository openAiDeSecurityContextRepository() {
        HttpSessionSecurityContextRepository repository = new HttpSessionSecurityContextRepository();
        repository.setSpringSecurityContextKey("SKILLPILOT_OPENAI_COACH_V1_SECURITY_CONTEXT");
        return repository;
    }

    @Bean
    OpenAiDeBindingAuthenticationFilter openAiDeBindingAuthenticationFilter(
            @Qualifier("openAiDeSecurityContextRepository") SecurityContextRepository contextRepository) {
        return new OpenAiDeBindingAuthenticationFilter(contextRepository);
    }

    @Bean
    OpenAiDeOAuthResourceValidationFilter openAiDeOAuthResourceValidationFilter(OpenAiDeProperties properties) {
        return new OpenAiDeOAuthResourceValidationFilter(properties.getOauthResource());
    }

    @Bean
    OpaqueTokenIntrospector openAiDeOpaqueTokenIntrospector(
            @Qualifier("openAiDeAuthorizationService") OAuth2AuthorizationService authorizationService,
            @Qualifier("openAiDeRegisteredClientRepository") RegisteredClientRepository registeredClients,
            OpenAiDeOperationalTelemetry telemetry,
            AuthenticatedClientPolicy policy,
            OpenAiDeProperties properties) {
        return new OpenAiDeOpaqueTokenIntrospector(
                authorizationService,
                registeredClients,
                telemetry,
                properties.getOauthResource(), () -> {
                    policy.assertCompatible();
                }, OpenAiDeClientProfiles.profileIdsByClient(properties));
    }

    @Bean
    OAuth2TokenGenerator<?> openAiDeOAuth2TokenGenerator() {
        return new DelegatingOAuth2TokenGenerator(
                new OAuth2AccessTokenGenerator(),
                new OpenAiDePublicRefreshTokenGenerator());
    }

    @Bean
    @ConditionalOnProperty(
            name = "skillpilot.openai.coach.v1.oauth.client-authentication-method",
            havingValue = CLIENT_AUTH_PRIVATE_KEY_JWT)
    OpenAiDeJwtClientAssertionValidator openAiDeJwtClientAssertionValidator(
            OpenAiDeProperties properties,
            JdbcOAuthClientAssertionReplayStore replayStore) {
        return new OpenAiDeJwtClientAssertionValidator(
                replayStore, properties.getOauth().getClientAssertionReplayCacheSize(),
                properties.getOauth().getClientAssertionClockSkew());
    }

    @Bean
    @Order(3)
    SecurityFilterChain openAiDeAuthorizationServerSecurityFilterChain(
            HttpSecurity http,
            @Qualifier("openAiDeRegisteredClientRepository") RegisteredClientRepository registeredClients,
            @Qualifier("openAiDeAuthorizationService") OAuth2AuthorizationService authorizationService,
            @Qualifier("openAiDeAuthorizationConsentService") OAuth2AuthorizationConsentService consentService,
            @Qualifier("openAiDeAuthorizationServerSettings") AuthorizationServerSettings authorizationServerSettings,
            OpenAiDeBindingAuthenticationFilter bindingFilter,
            OpenAiDeOAuthResourceValidationFilter resourceValidationFilter,
            @Qualifier("openAiDeSecurityContextRepository") SecurityContextRepository contextRepository,
            @Qualifier("openAiDeOAuth2TokenGenerator") OAuth2TokenGenerator<?> tokenGenerator,
            ObjectProvider<OpenAiDeJwtClientAssertionValidator> clientAssertionValidatorProvider,
            OpenAiDeCimdMetadataValidator.MetadataRetriever documentRetriever,
            AuthenticatedClientPolicy policy,
            OpenAiDeProperties properties,
            ObjectProvider<OpenAiNativeCimdValidator> nativeCimd,
            ObjectProvider<OpenAiNativeRefreshTokenFamilies> nativeFamilies,
            JdbcOperations jdbcOperations, PlatformTransactionManager transactionManager) throws Exception {
        org.springframework.security.config.annotation.web.configurers.oauth2.server.authorization.OAuth2AuthorizationServerConfigurer server =
                new org.springframework.security.config.annotation.web.configurers.oauth2.server.authorization.OAuth2AuthorizationServerConfigurer();
        RequestMatcher endpointsMatcher = server.getEndpointsMatcher();
        RequestMatcher authorizationEndpointMatcher =
                request -> AUTHORIZATION_ENDPOINT.equals(request.getRequestURI());

        http.securityMatcher(request -> endpointsMatcher.matches(request)
                        && !OpenAiDeOAuthMetadataController.AUTHORIZATION_SERVER_WELL_KNOWN_PATH
                                .equals(request.getRequestURI())
                        && !OpenAiDeOAuthMetadataController.OPENID_CONFIGURATION_PATH
                                .equals(request.getRequestURI()))
                .with(server, configurer -> configurer
                        .registeredClientRepository(registeredClients)
                        .authorizationService(authorizationService)
                        .authorizationConsentService(consentService)
                        .authorizationServerSettings(authorizationServerSettings)
                        .tokenGenerator(tokenGenerator)
                        .clientAuthentication(clientAuthentication -> {
                            boolean publicClientEnabled = isPublicClient(properties)
                                    || properties.getOauth().getNativeCimd().isEnabled();
                            if (publicClientEnabled) {
                                String publicClientId = properties.getOauth().getNativeCimd().isEnabled()
                                        ? properties.getOauth().getNativeCimd().getClientId()
                                        : properties.getOauth().getClientId();
                                clientAuthentication.authenticationConverters(converters -> {
                                    converters.add(0, new OpenAiDePublicRefreshClientAuthenticationConverter(publicClientId));
                                    converters.add(0, new OpenAiDePublicRevocationClientAuthenticationConverter(publicClientId));
                                });
                            }
                            // This configurer accepts one provider-list customizer. Keep the JWT
                            // decoder and the public-client providers in the same callback.
                            clientAuthentication.authenticationProviders(providers -> {
                                if (isPrivateKeyJwt(properties)) {
                                    OpenAiDeJwtClientAssertionValidator clientAssertionValidator =
                                            clientAssertionValidatorProvider.getIfAvailable();
                                    if (clientAssertionValidator == null) {
                                        throw new IllegalStateException(
                                                "OpenAI Coach V1 private_key_jwt requires the client assertion validator.");
                                    }
                                    var decoders = new HashMap<String, OpenAiDeClientAssertionDecoderFactory>();
                                    for (var profile : OpenAiDeClientProfiles.configurations(properties)) {
                                        if (isPrivateKeyJwt(profile)) {
                                            decoders.put(profile.getOauth().getClientId(),
                                                    new OpenAiDeClientAssertionDecoderFactory(profile,
                                                            clientAssertionValidator, documentRetriever, Clock.systemUTC()));
                                        }
                                    }
                                    providers.stream()
                                            .filter(JwtClientAssertionAuthenticationProvider.class::isInstance)
                                            .map(JwtClientAssertionAuthenticationProvider.class::cast)
                                            .forEach(provider -> provider.setJwtDecoderFactory(client -> {
                                                var decoderFactory = decoders.get(client.getClientId());
                                                if (decoderFactory == null) {
                                                    throw new BadJwtException("OpenAI JWT client is not in the configured profiles.");
                                                }
                                                return decoderFactory.createDecoder(client);
                                            }));
                                }
                                if (publicClientEnabled) {
                                    providers.add(0, new OpenAiDePublicRefreshClientAuthenticationProvider(registeredClients));
                                    providers.add(0, new OpenAiDePublicRevocationClientAuthenticationProvider(registeredClients));
                                }
                                providers.replaceAll(OpenAiDeClientAuthenticationDiagnostics::new);
                            });
                        })
                        .tokenEndpoint(endpoint -> endpoint.authenticationProviders(providers -> {
                            for (int i = 0; i < providers.size(); i++) {
                                if (providers.get(i) instanceof org.springframework.security.oauth2.server.authorization.authentication.OAuth2AuthorizationCodeAuthenticationProvider) {
                                    providers.set(i, new OAuthAuthorizationCodeExchangeGuard(providers.get(i),
                                            authorizationService, jdbcOperations, transactionManager));
                                } else if (properties.getOauth().getNativeCimd().isEnabled()
                                        && providers.get(i) instanceof org.springframework.security.oauth2.server.authorization.authentication.OAuth2RefreshTokenAuthenticationProvider) {
                                    providers.set(i, new OpenAiNativeFamilyRefreshAuthenticationProvider(providers.get(i),
                                            nativeFamilies.getObject(), properties.getOauth().getNativeCimd().getClientId()));
                                }
                            }
                        }))
                        .tokenRevocationEndpoint(endpoint -> endpoint.authenticationProviders(providers ->
                                OAuthTokenRevocationBoundary.restrict(providers, authorizationService)))
                        .authorizationEndpoint(endpoint -> {
                            endpoint.consentPage(CONSENT_ENDPOINT);
                            if (properties.getOauth().getNativeCimd().isEnabled()) {
                                endpoint.authenticationProviders(providers -> providers.stream()
                                        .filter(org.springframework.security.oauth2.server.authorization.authentication.OAuth2AuthorizationCodeRequestAuthenticationProvider.class::isInstance)
                                        .map(org.springframework.security.oauth2.server.authorization.authentication.OAuth2AuthorizationCodeRequestAuthenticationProvider.class::cast)
                                        .forEach(provider -> provider.setAuthenticationValidator(new OpenAiNativeAuthorizationValidator(nativeCimd.getObject()))));
                            }
                        }))
                .authorizeHttpRequests(authorize -> authorize.anyRequest().authenticated())
                .securityContext(context -> context.securityContextRepository(contextRepository))
                .csrf(csrf -> csrf.ignoringRequestMatchers(endpointsMatcher))
                .exceptionHandling(exceptions -> exceptions
                        .defaultAuthenticationEntryPointFor(
                                new LoginUrlAuthenticationEntryPoint(CONNECT_REQUIRED_ENDPOINT),
                                authorizationEndpointMatcher)
                        .defaultAuthenticationEntryPointFor(
                                new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED),
                                request -> true))
                .addFilterAfter(
                        bindingFilter,
                        org.springframework.security.web.context.SecurityContextHolderFilter.class)
                // Outermost, so the learner never sees the Whitelabel page of an authorization error.
                .addFilterBefore(new OpenAiDeAuthorizationErrorPage(),
                        org.springframework.security.web.context.SecurityContextHolderFilter.class)
                .addFilterBefore(new OAuthProfileDiagnosticsFilter("openai"),
                        org.springframework.security.web.context.SecurityContextHolderFilter.class)
                .addFilterBefore(resourceValidationFilter, OpenAiDeBindingAuthenticationFilter.class)
                .addFilterBefore(new org.springframework.web.filter.OncePerRequestFilter() {
                    @Override
                    protected void doFilterInternal(jakarta.servlet.http.HttpServletRequest request,
                            jakarta.servlet.http.HttpServletResponse response, jakarta.servlet.FilterChain chain)
                            throws jakarta.servlet.ServletException, java.io.IOException {
                        try {
                            policy.assertCompatible();
                        } catch (IllegalStateException | org.springframework.dao.DataAccessException
                                | org.springframework.transaction.TransactionException failure) {
                            response.setStatus(HttpStatus.SERVICE_UNAVAILABLE.value());
                            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                            response.getWriter().write("{\"error\":\"temporarily_unavailable\"}");
                            return;
                        }
                        chain.doFilter(request, response);
                    }
                }, OpenAiDeOAuthResourceValidationFilter.class);
        if (properties.getOauth().getNativeCimd().isEnabled()) {
            http.addFilterBefore(new OpenAiNativeClientRequestFilter(properties.getOauth().getNativeCimd().getClientId()),
                    OpenAiDeBindingAuthenticationFilter.class);
        }
        return http.build();
    }

    @Bean
    @Order(4)
    SecurityFilterChain openAiDeMcpSecurityFilterChain(
            HttpSecurity http,
            @Qualifier("openAiDeOpaqueTokenIntrospector") OpaqueTokenIntrospector introspector,
            OpenAiDeProperties properties) throws Exception {
        http.securityMatcher(
                        OpenAiDeV1ContractMetadata.INTERNAL_MCP_PATH,
                        OpenAiDeV1ContractMetadata.INTERNAL_MCP_PATH + "/**")
                .authorizeHttpRequests(authorize -> authorize
                        .anyRequest().hasAuthority("SCOPE_" + READ_SCOPE))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .csrf(csrf -> csrf.disable())
                .addFilterBefore(new OAuthProfileDiagnosticsFilter("openai"),
                        org.springframework.security.web.context.SecurityContextHolderFilter.class)
                .oauth2ResourceServer(resourceServer -> resourceServer
                        .opaqueToken(opaque -> opaque.introspector(introspector))
                        .authenticationEntryPoint((request, response, exception) -> {
                            response.setStatus(HttpStatus.UNAUTHORIZED.value());
                            response.setHeader(
                                    HttpHeaders.WWW_AUTHENTICATE,
                                    authenticationChallengeFor(request.getHeader(HttpHeaders.AUTHORIZATION), properties));
                            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                            response.getWriter().write("{\"error\":\"authentication_required\"}");
                        }));
        return http.build();
    }

    public static String discoveryAuthenticationChallenge(OpenAiDeProperties properties) {
        return "Bearer resource_metadata=\""
                + stripTrailingSlash(properties.getOauth().getProtectedResourceMetadata())
                + "\", scope=\"" + READ_SCOPE + " " + WRITE_SCOPE + "\"";
    }

    public static String authenticationChallenge(OpenAiDeProperties properties) {
        return bearerChallenge(
                properties,
                "invalid_token",
                "The access token is missing, expired, revoked, or invalid.");
    }

    public static String insufficientScopeChallenge(OpenAiDeProperties properties) {
        return bearerChallenge(
                properties,
                "insufficient_scope",
                "The access token does not grant the required SkillPilot write scope.");
    }

    private static String bearerChallenge(
            OpenAiDeProperties properties,
            String error,
            String errorDescription) {
        return "Bearer resource_metadata=\""
                + stripTrailingSlash(properties.getOauth().getProtectedResourceMetadata())
                + "\", scope=\"" + READ_SCOPE + " " + WRITE_SCOPE + "\""
                + ", error=\"" + error + "\""
                + ", error_description=\"" + errorDescription + "\"";
    }

    static String authenticationChallengeFor(
            String authorizationHeader,
            OpenAiDeProperties properties) {
        return hasText(authorizationHeader)
                ? authenticationChallenge(properties)
                : discoveryAuthenticationChallenge(properties);
    }

    private static void validateSettings(OpenAiDeProperties properties) {
        if (!hasText(properties.getOauth().getClientId())) {
            throw new IllegalStateException(
                    "skillpilot.openai.coach.v1.oauth.client-id must be set to the client ID entered in ChatGPT app management.");
        }
        Set<String> redirectUris = new LinkedHashSet<>();
        for (String value : properties.getOauth().getRedirectUris()) {
            if (hasText(value)) {
                redirectUris.add(value.trim());
            }
        }
        if (redirectUris.isEmpty()) {
            throw new IllegalStateException(
                    "skillpilot.openai.coach.v1.oauth.redirect-uris must contain the callback shown in ChatGPT app management.");
        }
        if (OpenAiDeClientProfiles.isNativeProfile(properties)) {
            if (!redirectUris.equals(Set.of(OpenAiDeProperties.OAuth.NativeCimd.REDIRECT_URI))) {
                throw new IllegalStateException("Native OpenAI callback must exactly match its resource-specific loopback pin.");
            }
        } else {
            redirectUris.forEach(value -> requireHttpsUri(value, "OpenAI Coach V1 OAuth redirect URI"));
        }
        String authenticationMethod = normalizedClientAuthenticationMethod(properties);
        if (!Set.of(
                        CLIENT_AUTH_NONE,
                        CLIENT_AUTH_CLIENT_SECRET_BASIC,
                        CLIENT_AUTH_PRIVATE_KEY_JWT)
                .contains(authenticationMethod)) {
            throw new IllegalStateException(
                    "OpenAI Coach V1 client authentication method must be none, client_secret_basic, or private_key_jwt.");
        }
        if (CLIENT_AUTH_CLIENT_SECRET_BASIC.equals(authenticationMethod)
                && !OpenAiDeSecureModeValidation.isValidClientSecret(
                        properties.getOauth().getClientSecret())) {
            throw new IllegalStateException(
                    "skillpilot.openai.coach.v1.oauth.client-secret must contain at least "
                            + OpenAiDeSecureModeValidation.MINIMUM_CLIENT_SECRET_LENGTH
                            + " non-whitespace characters for client_secret_basic.");
        }
        if (CLIENT_AUTH_CLIENT_SECRET_BASIC.equals(authenticationMethod)
                && properties.getOauth().getClientId().startsWith("https://")) {
            throw new IllegalStateException("ChatGPT CIMD identities require private_key_jwt; Basic is limited to a distinct transitional client.");
        }
        String revision = properties.getOauth().getAuthorizationPolicyVersion();
        if (revision == null || !revision.matches("[A-Za-z0-9][A-Za-z0-9._-]{0,63}")) {
            throw new IllegalStateException("OpenAI authorization-policy-version must be an explicit bounded revision.");
        }
        if (CLIENT_AUTH_PRIVATE_KEY_JWT.equals(authenticationMethod)) {
            if (properties.getOauth().getClientAssertionReplayCacheSize() <= 0) {
                throw new IllegalStateException(
                        "OpenAI Coach V1 client-assertion replay cache size must be positive.");
            }
            requireCimdClientId(properties.getOauth().getClientId());
            requireHttpsUri(properties.getOauth().getClientJwkSetUri(), "OpenAI Coach V1 client JWK Set URL");
            requireSameOrigin(
                    properties.getOauth().getClientId(),
                    properties.getOauth().getClientJwkSetUri(),
                    "OpenAI Coach V1 CIMD client ID and client JWK Set URL");
            clientAssertionSigningAlgorithm(properties);
            requireHttpsUri(properties.getOauth().getClientAssertionAudience(), "OpenAI client assertion audience");
            if (!OpenAiDeSecureModeValidation.validAssertionTimePolicy(properties)
                    || !SignatureAlgorithm.RS256.equals(clientAssertionSigningAlgorithm(properties))) {
                throw new IllegalStateException("OpenAI client assertions require RS256 and bounded lifetime/skew.");
            }
        }
        if (isConfidentialClient(properties)
                && normalizedLegacyClientIds(properties)
                        .contains(properties.getOauth().getClientId().trim())) {
            throw new IllegalStateException(
                    "OpenAI Coach V1 current confidential client ID must not also be listed as a legacy client ID.");
        }
        requireHttpsUri(properties.getMcpUrl(), "OpenAI Coach V1 public MCP endpoint");
        requireHttpsUri(properties.getOauthResource(), "OpenAI Coach V1 OAuth resource");
        requireHttpsUri(
                properties.getOauth().getProtectedResourceMetadata(),
                "OpenAI Coach V1 protected-resource metadata URL");
        OpenAiDeV1PublicContractValidation.requireExact(properties);
        if (properties.getServerBuild() == null
                || properties.getServerBuild().isBlank()
                || OpenAiDeV1ContractMetadata.DEFAULT_SERVER_BUILD.equals(
                        properties.getServerBuild().trim())) {
            throw new IllegalStateException(
                    "skillpilot.openai.coach.v1.server-build must identify the deployed build and must not be dev.");
        }
        if (properties.getOauth().getAccessTokenTtl() == null
                || properties.getOauth().getAccessTokenTtl().isZero()
                || properties.getOauth().getAccessTokenTtl().isNegative()) {
            throw new IllegalStateException("OpenAI Coach V1 access-token TTL must be positive.");
        }
        if (properties.getOauth().getRefreshTokenTtl() == null
                || properties.getOauth().getRefreshTokenTtl().isZero()
                || properties.getOauth().getRefreshTokenTtl().isNegative()) {
            throw new IllegalStateException("OpenAI Coach V1 refresh-token TTL must be positive.");
        }
    }

    static void validateAuthenticatedSettings(OpenAiDeProperties properties, boolean required, String issuer) {
        if (!required) {
            return;
        }
        if (!properties.getSecurity().isSecureMode() || !isPrivateKeyJwt(properties)) {
            throw new IllegalStateException("Authenticated OpenAI clients require secure mode and private_key_jwt; no downgrade is permitted.");
        }
        OpenAiDeTrustedJsonRetriever.requireTrustedUri(URI.create(properties.getOauth().getClientId()));
        OpenAiDeTrustedJsonRetriever.requireTrustedUri(URI.create(properties.getOauth().getClientJwkSetUri()));
        if (!"/oauth/jwks.json".equals(URI.create(properties.getOauth().getClientJwkSetUri()).getRawPath())
                || properties.getOauth().getRedirectUris().size() != 1) {
            throw new IllegalStateException("Authenticated OpenAI client requires the official JWKS and one exact app callback.");
        }
        URI callback = URI.create(properties.getOauth().getRedirectUris().getFirst());
        requireHttpsUri(callback.toString(), "OpenAI callback");
        if (!"chatgpt.com".equals(callback.getHost()) || (callback.getPort() != -1 && callback.getPort() != 443)
                || callback.getRawPath() == null
                || !("/connector_platform_oauth_redirect".equals(callback.getRawPath())
                    || callback.getRawPath().matches("/connector/oauth/[A-Za-z0-9_-]+"))) {
            throw new IllegalStateException("Authenticated OpenAI client callback must be the exact ChatGPT connector callback.");
        }
        String origin = issuer.substring(0, issuer.length() - ISSUER_PATH.length());
        String audience = properties.getOauth().getClientAssertionAudience();
        if (!issuer.equals(audience) && !(origin + TOKEN_ENDPOINT).equals(audience)) {
            throw new IllegalStateException("OpenAI assertion audience must exactly pin this authorization server issuer or token endpoint, not the MCP resource.");
        }
    }

    static String policyFingerprint(OpenAiDeProperties properties) {
        var oauth = properties.getOauth();
        String contract = String.join("\n", "openai-profile-v2", OpenAiDeClientProfiles.primaryProfileId(properties),
                oauth.getAuthorizationPolicyVersion(), oauth.getClientId(),
                normalizedClientAuthenticationMethod(properties),
                isPrivateKeyJwt(properties) ? oauth.getClientJwkSetUri() : "",
                isPrivateKeyJwt(properties) ? oauth.getClientAssertionSigningAlgorithm() : "",
                isPrivateKeyJwt(properties) ? oauth.getClientAssertionAudience() : "",
                isPrivateKeyJwt(properties) ? oauth.getClientAssertionClockSkew().toString() : "",
                isPrivateKeyJwt(properties) ? oauth.getClientAssertionMaxLifetime().toString() : "",
                String.join("\n", oauth.getRedirectUris().stream().sorted().toList()),
                properties.getOauthResource(), READ_SCOPE, WRITE_SCOPE, OFFLINE_SCOPE,
                oauth.getAccessTokenTtl().toString(), oauth.getRefreshTokenTtl().toString(), "pkce+consent+rotate");
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(contract.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException impossible) {
            throw new IllegalStateException("Required policy digest is unavailable.", impossible);
        }
    }

    static boolean isPrivateKeyJwt(OpenAiDeProperties properties) {
        return CLIENT_AUTH_PRIVATE_KEY_JWT.equals(normalizedClientAuthenticationMethod(properties));
    }

    static boolean isClientSecretBasic(OpenAiDeProperties properties) {
        return CLIENT_AUTH_CLIENT_SECRET_BASIC.equals(
                normalizedClientAuthenticationMethod(properties));
    }

    static boolean isPublicClient(OpenAiDeProperties properties) {
        return CLIENT_AUTH_NONE.equals(normalizedClientAuthenticationMethod(properties));
    }

    static boolean isConfidentialClient(OpenAiDeProperties properties) {
        return isClientSecretBasic(properties) || isPrivateKeyJwt(properties);
    }

    private static ClientAuthenticationMethod clientAuthenticationMethod(
            OpenAiDeProperties properties) {
        return switch (normalizedClientAuthenticationMethod(properties)) {
            case CLIENT_AUTH_CLIENT_SECRET_BASIC -> ClientAuthenticationMethod.CLIENT_SECRET_BASIC;
            case CLIENT_AUTH_PRIVATE_KEY_JWT -> ClientAuthenticationMethod.PRIVATE_KEY_JWT;
            case CLIENT_AUTH_NONE -> ClientAuthenticationMethod.NONE;
            default -> throw new IllegalStateException(
                    "Unsupported OpenAI Coach V1 OAuth client authentication method.");
        };
    }

    private static String encodedClientSecret(
            RegisteredClient existing,
            String configuredClientSecret) {
        if (existing != null
                && hasText(existing.getClientSecret())
                && CLIENT_SECRET_PASSWORD_ENCODER.matches(
                        configuredClientSecret,
                        existing.getClientSecret())) {
            return existing.getClientSecret();
        }
        return CLIENT_SECRET_PASSWORD_ENCODER.encode(configuredClientSecret);
    }

    private static boolean clientSecretMatches(
            RegisteredClient persisted,
            OpenAiDeProperties properties) {
        if (!isClientSecretBasic(properties)) {
            return persisted.getClientSecret() == null;
        }
        return hasText(persisted.getClientSecret())
                && CLIENT_SECRET_PASSWORD_ENCODER.matches(
                        properties.getOauth().getClientSecret(),
                        persisted.getClientSecret());
    }

    static String normalizedClientAuthenticationMethod(OpenAiDeProperties properties) {
        String configured = properties.getOauth().getClientAuthenticationMethod();
        return configured == null ? "" : configured.trim().toLowerCase(Locale.ROOT);
    }

    static List<String> normalizedLegacyClientIds(OpenAiDeProperties properties) {
        LinkedHashSet<String> normalized = new LinkedHashSet<>();
        List<String> configured = properties.getOauth().getLegacyClientIds();
        if (configured == null) {
            return List.of();
        }
        for (String clientId : configured) {
            if (clientId == null || clientId.isBlank()) {
                throw new IllegalStateException(
                        "OpenAI Coach V1 legacy client IDs must not contain blank entries.");
            }
            normalized.add(clientId.trim());
        }
        return List.copyOf(normalized);
    }

    static SignatureAlgorithm clientAssertionSigningAlgorithm(OpenAiDeProperties properties) {
        String configured = properties.getOauth().getClientAssertionSigningAlgorithm();
        SignatureAlgorithm algorithm =
                configured == null ? null : SignatureAlgorithm.from(configured.trim().toUpperCase(Locale.ROOT));
        if (algorithm == null) {
            throw new IllegalStateException(
                    "OpenAI Coach V1 client-assertion signing algorithm must be a supported asymmetric JWS algorithm.");
        }
        return algorithm;
    }

    private static void requireCimdClientId(String value) {
        requireHttpsUri(value, "OpenAI Coach V1 CIMD client ID");
        String path = URI.create(value).getRawPath();
        if (path == null || path.isBlank() || "/".equals(path)) {
            throw new IllegalStateException(
                    "OpenAI Coach V1 CIMD client ID must identify an HTTPS metadata document, not only an origin.");
        }
    }

    private static void requireSameOrigin(String first, String second, String label) {
        if (!OpenAiDeSecureModeValidation.haveSameStrictHttpsOrigin(first, second)) {
            throw new IllegalStateException(label + " must have the same HTTPS origin.");
        }
    }

    static void requireHttpsUri(String value, String label) {
        if (!hasText(value)) {
            throw new IllegalStateException(label + " must be configured.");
        }
        if (!value.equals(value.trim())) {
            throw new IllegalStateException(label + " must not contain leading or trailing whitespace.");
        }
        if (!OpenAiDeSecureModeValidation.isStrictHttpsUri(value)) {
            throw new IllegalStateException(
                    label + " must be an absolute HTTPS URL without user-info, query, or fragment.");
        }
    }

    static void requireHttpsOrigin(String value, String label) {
        requireHttpsUri(value, label);
        URI uri = URI.create(value);
        String path = uri.getRawPath();
        if (path != null && !path.isEmpty() && !"/".equals(path)) {
            throw new IllegalStateException(label + " must not contain a path.");
        }
    }

    private static boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    static String stripTrailingSlash(String value) {
        String normalized = value == null ? "" : value.trim();
        while (normalized.endsWith("/")) {
            normalized = normalized.substring(0, normalized.length() - 1);
        }
        return normalized;
    }
}
