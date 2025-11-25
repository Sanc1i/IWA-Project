package com.kuba.backend.message.response;

import lombok.Getter;
import lombok.Setter;
import org.springframework.security.core.GrantedAuthority;
import java.util.Collection;
import java.util.List;
import java.util.stream.Collectors;

@Getter
@Setter
public class JwtResponse {
    private String token;
    private String type = "Bearer";
    private String email;
    private List<String> authorities;
    private Long id;

    public JwtResponse(String token, String email, Long id, Collection<? extends GrantedAuthority> authorities) {
        this.token = token;
        this.email = email;
        this.id = id;
        this.authorities = authorities.stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());
    }
}