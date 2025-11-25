package com.kuba.backend.service;

import java.util.List;

import com.kuba.backend.model.Student;
import com.kuba.backend.model.Teacher;
import com.kuba.backend.repo.StudentRepo;
import com.kuba.backend.repo.TeacherRepo;
import org.springframework.stereotype.Service;

import com.kuba.backend.model.Subject;
import com.kuba.backend.repo.SubjectRepo;

@Service
public class SubjectService {
    private final SubjectRepo subjectRepository;
    private final TeacherRepo teacherRepository;
    private final StudentRepo studentRepository;

    public SubjectService(SubjectRepo subjectRepository, TeacherRepo teacherRepository, StudentRepo studentRepository) {
        this.subjectRepository = subjectRepository;
        this.teacherRepository = teacherRepository;
        this.studentRepository = studentRepository;
    }

    public List<Subject> getAllSubjects() {
        return subjectRepository.findAll();
    }

    public Subject getSubjectById(Long id) {
        return subjectRepository.findById(id).orElse(null);
    }

    public Subject saveSubject(Subject subject) {
        return subjectRepository.save(subject);
    }

    public void assignTeacherToSubject(Long subjectId, Long teacherId) {
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new IllegalArgumentException("Subject not found with ID: " + subjectId));
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new IllegalArgumentException("Teacher not found with ID: " + teacherId));

        subject.setTeacher(teacher);
        subjectRepository.save(subject);
    }

    public Subject updateSubject(Long id, Subject updatedSubject) {
        return subjectRepository.findById(id).map(subject -> {
            subject.setName(updatedSubject.getName());
            if (updatedSubject.getTeacher() != null && updatedSubject.getTeacher().getId() != null) {
                Teacher teacher = teacherRepository.findById(updatedSubject.getTeacher().getId())
                        .orElseThrow(() -> new IllegalArgumentException("Teacher not found"));
                subject.setTeacher(teacher);
            } else if (updatedSubject.getTeacher() == null) {
                subject.setTeacher(null);
            }
            return subjectRepository.save(subject);
        }).orElse(null);
    }

    public Subject partiallyUpdateSubject(Long id, Subject partialSubject) {
        return subjectRepository.findById(id).map(subject -> {
            if (partialSubject.getName() != null) {
                subject.setName(partialSubject.getName());
            }
            if (partialSubject.getTeacher() != null && partialSubject.getTeacher().getId() != null) {
                Teacher teacher = teacherRepository.findById(partialSubject.getTeacher().getId())
                        .orElseThrow(() -> new IllegalArgumentException("Teacher not found"));
                subject.setTeacher(teacher);
            } else if (partialSubject.getTeacher() == null) {
                subject.setTeacher(null);
            }
            return subjectRepository.save(subject);
        }).orElse(null);
    }

    public void updateAllSubjects(List<Subject> subjects) {
        subjectRepository.saveAll(subjects);
    }

    public void deleteSubject(Long id) {
        subjectRepository.deleteById(id);
    }

    public void deleteAllSubjects() {
        subjectRepository.deleteAll();
    }

    public void removeSubjectFromAllStudents(Long subjectId) {
        Subject subject = subjectRepository.findById(subjectId).orElse(null);
        if (subject == null) return;

        List<Student> students = studentRepository.findAllBySubjects_Id(subjectId);
        for (Student student : students) {
            student.getSubjects().remove(subject);
        }

        studentRepository.saveAll(students);
    }
}