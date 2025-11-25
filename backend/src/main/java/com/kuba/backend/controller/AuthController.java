package com.kuba.backend.controller;

import com.kuba.backend.model.*;
import com.kuba.backend.repo.StudentRepo;
import com.kuba.backend.repo.TeacherRepo;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.kuba.backend.message.request.SignUpForm;
import com.kuba.backend.message.request.LoginForm;
import com.kuba.backend.message.response.JwtResponse;
import com.kuba.backend.message.response.ResponseMessage;
import com.kuba.backend.repo.UserRepo;
import com.kuba.backend.repo.RoleRepo;
import com.kuba.backend.security.Jwt.JwtProvider;


@RestController
@CrossOrigin(origins = "http://localhost:4200", maxAge = 3600)
@RequestMapping("/api/auth")
public class AuthController {
    private final DaoAuthenticationProvider daoAuthenticationProvider;
    private final UserRepo userRepository;
    private final RoleRepo roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtProvider jwtProvider;
    private final StudentRepo studentRepository;
    private final TeacherRepo teacherRepository;

    @Autowired
    public AuthController(DaoAuthenticationProvider daoAuthenticationProvider,
                              UserRepo userRepository, RoleRepo roleRepository,
                              PasswordEncoder passwordEncoder, JwtProvider jwtProvider,
                              StudentRepo studentRepository, TeacherRepo teacherRepository) {
        this.daoAuthenticationProvider = daoAuthenticationProvider;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtProvider = jwtProvider;
        this.studentRepository = studentRepository;
        this.teacherRepository = teacherRepository;
    }

    @PostMapping("/signin")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginForm loginRequest) {
        Authentication authentication = daoAuthenticationProvider.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));
        SecurityContextHolder.getContext().setAuthentication(authentication);

        String jwt = jwtProvider.generateJwtToken(authentication);
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();

        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + userDetails.getUsername()));

        return ResponseEntity.ok(new JwtResponse(jwt, userDetails.getUsername(), user.getId(), userDetails.getAuthorities()));
    }

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignUpForm signUpRequest) {
        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            return new ResponseEntity<>(new ResponseMessage("Fail -> Email is already taken."), HttpStatus.BAD_REQUEST);
        }

        // Create User
        User user = new User(signUpRequest.getEmail(), passwordEncoder.encode(signUpRequest.getPassword()));
        Role role = getRole(signUpRequest);
        user.setRole(role);
        userRepository.save(user);

        if ("STUDENT".equalsIgnoreCase(signUpRequest.getRole())) {
            Student student = new Student();
            student.setName(signUpRequest.getName());
            student.setUser(user);
            studentRepository.save(student);

            user.setStudent(student);
        } else if ("TEACHER".equalsIgnoreCase(signUpRequest.getRole())) {
            Teacher teacher = new Teacher();
            teacher.setName(signUpRequest.getName());
            teacher.setUser(user);
            teacherRepository.save(teacher);

            user.setTeacher(teacher);
        }
        userRepository.save(user);
        return new ResponseEntity<>(new ResponseMessage("User registered successfully."), HttpStatus.OK);
    }



    private Role getRole(SignUpForm signUpRequest) {
        String strRole = signUpRequest.getRole();
        return switch (strRole.toLowerCase()) {
            case "teacher" -> roleRepository.findByName(RoleName.ROLE_ADMIN)
                    .orElseThrow(() -> new RuntimeException("Fail -> Cause: Admin Role not found."));
            case "student" -> roleRepository.findByName(RoleName.ROLE_USER)
                    .orElseThrow(() -> new RuntimeException("Fail -> Cause: User Role not found."));
            default -> roleRepository.findByName(RoleName.ROLE_USER)
                    .orElseThrow(() -> new RuntimeException("Fail -> Cause: User Role not found."));
        };
    }
}
