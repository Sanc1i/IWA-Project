package com.kuba.backend.service;

import java.util.List;

import com.kuba.backend.model.User;
import com.kuba.backend.repo.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.kuba.backend.model.Teacher;
import com.kuba.backend.repo.TeacherRepo;

@Service
public class TeacherService{
    private final TeacherRepo teacherRepo;
    private final UserRepo userRepo;

    public TeacherService(TeacherRepo teacherRepo, UserRepo userRepo) {
        this.teacherRepo = teacherRepo;
        this.userRepo = userRepo;
    }

    public List<Teacher> getAllTeachers() {
        return teacherRepo.findAll();
    }

    public Teacher getTeacherById(Long id) {
        return teacherRepo.findById(id).orElse(null);
    }

    public Teacher saveTeacher(Teacher teacher) {
        if (teacher.getUser() != null && teacher.getUser().getId() != null) {
            User user = userRepo.findById(teacher.getUser().getId())
                    .orElseThrow(() -> new RuntimeException("User not found with id: " + teacher.getUser().getId()));
            teacher.setUser(user);
        } else if (teacher.getUser() != null && teacher.getUser().getId() == null) {
            throw new IllegalArgumentException("User ID must be provided when associating an existing user.");
        }
        return teacherRepo.save(teacher); // Return the saved entity
    }

    public Teacher updateTeacher(Long id, Teacher updatedTeacher) {
        return teacherRepo.findById(id)
                .map(existingTeacher -> {
                    existingTeacher.setName(updatedTeacher.getName());
                    if (updatedTeacher.getUser() != null && updatedTeacher.getUser().getId() != null) {
                        User user = userRepo.findById(updatedTeacher.getUser().getId())
                                .orElseThrow(() -> new RuntimeException("User not found with id: " + updatedTeacher.getUser().getId()));
                        existingTeacher.setUser(user);
                    } else if (updatedTeacher.getUser() == null) {
                        existingTeacher.setUser(null); // Allow unassigning user
                    }

                    return teacherRepo.save(existingTeacher);
                })
                .orElseThrow(() -> new RuntimeException("Teacher not found with id: " + id));
    }


    public void updateAllTeachers(List<Teacher> teachers) {
        teacherRepo.saveAll(teachers);
    }

    public Teacher partiallyUpdateTeacher(Long id, Teacher partialTeacher) {
        return teacherRepo.findById(id)
                .map(existingTeacher -> {
                    if (partialTeacher.getName() != null) {
                        existingTeacher.setName(partialTeacher.getName());
                    }
                    if (partialTeacher.getUser() != null) {
                        if (partialTeacher.getUser().getId() != null) {
                            User user = userRepo.findById(partialTeacher.getUser().getId())
                                    .orElseThrow(() -> new RuntimeException("User not found with id: " + partialTeacher.getUser().getId()));
                            existingTeacher.setUser(user);
                        } else {
                            existingTeacher.setUser(null);
                        }
                    }

                    return teacherRepo.save(existingTeacher);
                })
                .orElseThrow(() -> new RuntimeException("Teacher not found with id: " + id));
    }

    public void deleteTeacher(Long id) {
        teacherRepo.deleteById(id);
    }

    public void deleteAllTeachers() {
        teacherRepo.deleteAll();
    }
}