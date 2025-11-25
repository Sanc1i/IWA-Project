package com.kuba.backend.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;

@Data
@NoArgsConstructor
public class GradeCreateRequest {
    @NotNull(message = "Grade value is required")
    @Min(value = 1, message = "Grade value must be at least 1")
    @Max(value = 5, message = "Grade value must be at most 5")
    private Float value;

    private String description;

    @NotNull(message = "Student ID is required")
    private Long studentId;

    @NotNull(message = "Subject ID is required")
    private Long subjectId;
}