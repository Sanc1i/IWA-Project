package com.kuba.backend.controller;

import com.kuba.backend.model.Subject;
import com.kuba.backend.service.GradeService;
import com.kuba.backend.service.SubjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
@RequestMapping("/api/subjects")
@RequiredArgsConstructor
public class SubjectController {

    private final SubjectService subjectService;
    private final GradeService gradeService;

    @GetMapping
    public ResponseEntity<List<Subject>> getAllSubjects() {
        try {
            List<Subject> subjects = subjectService.getAllSubjects();
            return ResponseEntity.ok(subjects);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Subject> getSubjectById(@PathVariable Long id) {
        try {
            Subject subject = subjectService.getSubjectById(id);
            if (subject != null) {
                return ResponseEntity.ok(subject);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PostMapping
    public ResponseEntity<Subject> createSubject(@RequestBody Subject subject) {
        try {
            Subject createdSubject = subjectService.saveSubject(subject);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdSubject);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Subject> updateSubject(@PathVariable Long id, @RequestBody Subject subject) {
        try {
            Subject updatedSubject = subjectService.updateSubject(id, subject);
            if (updatedSubject != null) {
                return ResponseEntity.ok(updatedSubject);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PatchMapping("/{id}")
    public ResponseEntity<Subject> partiallyUpdateSubject(@PathVariable Long id, @RequestBody Map<String, Object> updates) {
        try {
            Subject existingSubject = subjectService.getSubjectById(id);
            if (existingSubject == null) {
                return ResponseEntity.notFound().build();
            }

            if (updates.containsKey("teacher")) {
                Object teacherObject = updates.get("teacher");
                if (teacherObject instanceof Map) {
                    Map<String, Object> teacherMap = (Map<String, Object>) teacherObject;
                    if (teacherMap.containsKey("id")) {
                        Long teacherId = Long.valueOf(teacherMap.get("id").toString());
                        subjectService.assignTeacherToSubject(id, teacherId);
                        return ResponseEntity.ok(subjectService.getSubjectById(id));
                    }
                }
            }

            if (updates.containsKey("name")) {
                existingSubject.setName(updates.get("name").toString());
                Subject updatedSubject = subjectService.saveSubject(existingSubject);
                return ResponseEntity.ok(updatedSubject);
            }

            return ResponseEntity.badRequest().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PutMapping("/batch")
    public ResponseEntity<List<Subject>> updateAllSubjects(@RequestBody List<Subject> subjects) {
        try {
            subjectService.updateAllSubjects(subjects);
            List<Subject> allSubjects = subjectService.getAllSubjects();
            return ResponseEntity.ok(allSubjects);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSubject(@PathVariable Long id) {
        try {
            Subject subject = subjectService.getSubjectById(id);
            if (subject == null) {
                return ResponseEntity.notFound().build();
            }

            subjectService.removeSubjectFromAllStudents(id);
            gradeService.deleteGradesBySubjectId(id);
            subjectService.deleteSubject(id);

            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteAllSubjects() {
        try {
            subjectService.deleteAllSubjects();
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}