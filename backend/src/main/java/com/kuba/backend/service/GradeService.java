package com.kuba.backend.service;

import com.kuba.backend.dto.*;
import com.kuba.backend.model.*;
import com.kuba.backend.repo.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class GradeService {

    @Autowired
    private GradeRepo gradeRepository;

    @Autowired
    private StudentRepo studentRepository;

    @Autowired
    private SubjectRepo subjectRepository;

    public List<GradeListDTO> getAllGrades() {
        return gradeRepository.findAll().stream()
                .map(GradeListDTO::new)
                .collect(Collectors.toList());
    }

    public GradeDto getGradeById(Long id) {
        Grade grade = gradeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Grade not found with id: " + id));
        return new GradeDto(grade);
    }

    public List<GradeDto> getGradesByStudentId(Long studentId) {
        List<Grade> grades = gradeRepository.findByStudentId(studentId);
        return grades.stream()
                .map(GradeDto::new)
                .collect(Collectors.toList());
    }

    public List<GradeDto> getGradesBySubjectId(Long subjectId) {
        List<Grade> grades = gradeRepository.findBySubjectId(subjectId);
        return grades.stream()
                .map(GradeDto::new)
                .collect(Collectors.toList());
    }

    public GradeDto createGrade(GradeCreateRequest request) {
        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found with id: " + request.getStudentId()));

        Subject subject = subjectRepository.findById(request.getSubjectId())
                .orElseThrow(() -> new RuntimeException("Subject not found with id: " + request.getSubjectId()));

        if (!student.getSubjects().contains(subject)) {
            throw new RuntimeException("Student is not enrolled in this subject");
        }

        Grade grade = new Grade();
        grade.setValue(request.getValue());
        grade.setDescription(request.getDescription());
        grade.setStudent(student);
        grade.setSubject(subject);

        Grade savedGrade = gradeRepository.save(grade);
        return new GradeDto(savedGrade);
    }

    public GradeDto updateGrade(Long id, GradeUpdateRequest request) {
        Grade grade = gradeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Grade not found with id: " + id));

        if (request.getValue() != null) {
            grade.setValue(request.getValue());
        }
        if (request.getDescription() != null) {
            grade.setDescription(request.getDescription());
        }

        Grade updatedGrade = gradeRepository.save(grade);
        return new GradeDto(updatedGrade);
    }

    public void deleteGrade(Long id) {
        if (!gradeRepository.existsById(id)) {
            throw new RuntimeException("Grade not found with id: " + id);
        }
        gradeRepository.deleteById(id);
    }

    public void deleteGradesBySubjectId(Long subjectId) {
        gradeRepository.deleteBySubjectId(subjectId);
    }
}
