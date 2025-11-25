package com.kuba.backend.dto;
import com.kuba.backend.model.Grade;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class GradeDto {
    private Long id;
    private Float value;
    private String description;
    private Long studentId;
    private String studentName;
    private Long subjectId;
    private String subjectName;
    private String teacherName;

    public GradeDto(Grade grade) {
        this.id = grade.getId();
        this.value = grade.getValue();
        this.description = grade.getDescription();

        if (grade.getStudent() != null) {
            this.studentId = grade.getStudent().getId();
            this.studentName = grade.getStudent().getName();
        }

        if (grade.getSubject() != null) {
            this.subjectId = grade.getSubject().getId();
            this.subjectName = grade.getSubject().getName();

            if (grade.getSubject().getTeacher() != null) {
                this.teacherName = grade.getSubject().getTeacher().getName();
            }
        }
    }
}