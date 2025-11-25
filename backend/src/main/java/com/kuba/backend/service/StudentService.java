package com.kuba.backend.service;

import java.util.List;

import com.kuba.backend.model.Subject;
import com.kuba.backend.model.User;
import com.kuba.backend.repo.SubjectRepo;
import com.kuba.backend.repo.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.kuba.backend.model.Student;
import com.kuba.backend.repo.StudentRepo;

@Service
public class StudentService {
    private final StudentRepo studentRepo;
    private final SubjectRepo subjectRepo;
    private final UserRepo userRepo;

    @Autowired
    public StudentService(StudentRepo studentRepo, SubjectRepo subjectRepo, UserRepo userRepo) {
        this.studentRepo = studentRepo;
        this.subjectRepo = subjectRepo;
        this.userRepo = userRepo;
    }

    public List<Student> getAllStudents() {
        return studentRepo.findAll();
    }
    public Student getStudentById(Long id) {
        return studentRepo.findById(id).orElse(null);
    }


    public Student saveStudent(Student student) {
        if (student.getUser() != null && student.getUser().getId() != null) {
            User user = userRepo.findById(student.getUser().getId())
                    .orElseThrow(() -> new RuntimeException("User not found with id: " + student.getUser().getId()));
            student.setUser(user);
        } else if (student.getUser() != null && student.getUser().getId() == null) {
            throw new IllegalArgumentException("User ID must be provided when associating an existing user.");
        }
        return studentRepo.save(student);
    }

    public void assignSubjectToStudent(Long studentId, Long subjectId) {
        Student student = studentRepo.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Subject subject = subjectRepo.findById(subjectId)
                .orElseThrow(() -> new RuntimeException("Subject not found"));

        student.getSubjects().add(subject);
        studentRepo.save(student);
    }


    public void updateAllStudents(List<Student> students) {
        studentRepo.saveAll(students);
    }

    public Student updateStudent(Long id, Student updatedStudent) {
        return studentRepo.findById(id)
                .map(existingStudent -> {
                    existingStudent.setName(updatedStudent.getName());

                    if (updatedStudent.getUser() != null && updatedStudent.getUser().getId() != null) {
                        User user = userRepo.findById(updatedStudent.getUser().getId())
                                .orElseThrow(() -> new RuntimeException("User not found with id: " + updatedStudent.getUser().getId()));
                        existingStudent.setUser(user);
                    } else if (updatedStudent.getUser() == null) {
                        existingStudent.setUser(null);
                    }
                    return studentRepo.save(existingStudent);
                })
                .orElseThrow(() -> new RuntimeException("Student not found with id: " + id));
    }

    public Student partiallyUpdateStudent(Long id, Student partialStudent) {
        return studentRepo.findById(id)
                .map(existingStudent -> {
                    if (partialStudent.getName() != null) {
                        existingStudent.setName(partialStudent.getName());
                    }
                    if (partialStudent.getUser() != null) {
                        if (partialStudent.getUser().getId() != null) {
                            User user = userRepo.findById(partialStudent.getUser().getId())
                                    .orElseThrow(() -> new RuntimeException("User not found with id: " + partialStudent.getUser().getId()));
                            existingStudent.setUser(user);
                        } else {
                            existingStudent.setUser(null);
                        }
                    }

                    return studentRepo.save(existingStudent);
                })
                .orElseThrow(() -> new RuntimeException("Student not found with id: " + id));
    }

    public void deleteStudent(Long id) {
        studentRepo.deleteById(id);
    }

    public void deleteAllStudents() {
        studentRepo.deleteAll();
    }
}