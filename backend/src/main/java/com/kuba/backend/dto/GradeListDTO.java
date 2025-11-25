package com.kuba.backend.dto;

import com.kuba.backend.model.Grade;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class GradeListDTO {
    private Long id;
    private Float value;
    private String description;
    private String studentName;
    private String subjectName;

    public GradeListDTO(Grade grade) {
        this.id = grade.getId();
        this.value = grade.getValue();
        this.description = grade.getDescription();
        this.studentName = grade.getStudent() != null ? grade.getStudent().getName() : null;
        this.subjectName = grade.getSubject() != null ? grade.getSubject().getName() : null;
    }
}