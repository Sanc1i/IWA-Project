package com.kuba.backend.controller;

import com.kuba.backend.model.Student;
import com.kuba.backend.model.User;
import com.kuba.backend.service.StudentService;
import com.kuba.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
@RequestMapping("/api/students")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;
    private final UserService userService;

    @GetMapping
    public ResponseEntity<List<Student>> getAllStudents() {
        try {
            List<Student> students = studentService.getAllStudents();
            return ResponseEntity.ok(students);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudentById(@PathVariable Long id) {
        try {
            Student student = studentService.getStudentById(id);
            if (student != null) {
                return ResponseEntity.ok(student);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PostMapping
    public ResponseEntity<Student> createStudent(@RequestBody Student student) {
        try {
            Student savedStudent = studentService.saveStudent(student);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedStudent);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PostMapping("/{studentId}/subjects")
    public ResponseEntity<String> assignSubjectToStudent(@PathVariable Long studentId, @RequestBody AssignSubjectRequest request) {
        try {
            studentService.assignSubjectToStudent(studentId, request.getSubjectId());
            return ResponseEntity.ok("Subject assigned to student successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PatchMapping("/{id}")
    public ResponseEntity<Student> partiallyUpdateStudent(@PathVariable Long id, @RequestBody Student partialStudent) {
        try {
            Student updatedStudent = studentService.partiallyUpdateStudent(id, partialStudent);
            return ResponseEntity.ok(updatedStudent);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Student> updateStudent(@PathVariable Long id, @RequestBody Student student) {
        try {
            Student updatedStudent = studentService.updateStudent(id, student);
            return ResponseEntity.ok(updatedStudent);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PutMapping
    public ResponseEntity<List<Student>> updateAllStudents(@RequestBody List<Student> students) {
        try {
            studentService.updateAllStudents(students);
            // Return updated students for consistency
            List<Student> allStudents = studentService.getAllStudents();
            return ResponseEntity.ok(allStudents);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
        try {
            Student student = studentService.getStudentById(id);
            if (student != null) {
                User user = student.getUser();
                if (user != null) {
                    student.setUser(null);
                    user.setStudent(null);
                    userService.deleteUser(user.getId());
                }
                studentService.deleteStudent(id);
                return ResponseEntity.noContent().build();
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteAllStudents() {
        try {
            List<Student> students = studentService.getAllStudents();
            for (Student student : students) {
                User user = student.getUser();
                if (user != null) {
                    student.setUser(null);
                    user.setStudent(null);
                    userService.deleteUser(user.getId());
                }
            }
            studentService.deleteAllStudents();
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }


    public static class AssignSubjectRequest {
        private Long subjectId;

        public Long getSubjectId() {
            return subjectId;
        }

        public void setSubjectId(Long subjectId) {
            this.subjectId = subjectId;
        }
    }
}