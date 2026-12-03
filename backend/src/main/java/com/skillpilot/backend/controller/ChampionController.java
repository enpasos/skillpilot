package com.skillpilot.backend.controller;

import com.skillpilot.backend.api.ChampionRegistrationRequest;
import com.skillpilot.backend.api.ChampionRegistrationResponse;
import com.skillpilot.backend.api.ChampionRoleApi;
import com.skillpilot.backend.api.CurriculumChampionProfile;
import com.skillpilot.backend.service.ChampionRoleRefusal;
import com.skillpilot.backend.service.CurriculaService;
import java.util.List;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/ui/curricula/champions")
public class ChampionController {

    private final CurriculaService curriculaService;

    public ChampionController(CurriculaService curriculaService) {
        this.curriculaService = curriculaService;
    }

    @GetMapping("/me")
    public List<CurriculumChampionProfile> getMyChampionships(@AuthenticationPrincipal OAuth2User principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not authenticated");
        }
        String githubId = principal.getAttribute("login");
        return curriculaService.getChampionsByGithubId(githubId);
    }

    @PostMapping("/register")
    public ChampionRegistrationResponse register(
            @AuthenticationPrincipal OAuth2User principal,
            @RequestBody ChampionRegistrationRequest request) {

        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not authenticated");
        }
        // The role always belongs to the signed-in account; an account named in the body is ignored.
        String githubId = principal.getAttribute("login");
        return curriculaService.registerChampion(new ChampionRegistrationRequest(
                request.curriculumId(),
                request.skillpilotId(),
                githubId,
                request.topicId(),
                request.learnerFromRoleId()));
    }

    /** Ends one role of the signed-in account. Its other roles stay as they are. */
    @PostMapping("/{championId}/end")
    public ResponseEntity<Void> end(
            @AuthenticationPrincipal OAuth2User principal,
            @PathVariable String championId) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not authenticated");
        }
        curriculaService.endChampionRole(principal.getAttribute("login"), championId);
        return ResponseEntity.noContent().build();
    }

    /** Error bodies carry no message text in production; the role management reads this code. */
    @ExceptionHandler(ChampionRoleRefusal.class)
    public ResponseEntity<ChampionRoleApi.ErrorResponse> refused(ChampionRoleRefusal refusal) {
        return ResponseEntity.status(refusal.getStatusCode())
                .cacheControl(CacheControl.noStore())
                .body(new ChampionRoleApi.ErrorResponse(refusal.errorCode()));
    }

    @PostMapping("/{championId}/trial")
    public CurriculumChampionProfile trial(
            @AuthenticationPrincipal OAuth2User principal,
            @PathVariable String championId,
            @RequestBody com.skillpilot.backend.api.ChampionTrialRequest request) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not authenticated");
        }
        return curriculaService.updateChampionTrial(principal.getAttribute("login"), championId, request);
    }
}
