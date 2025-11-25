package com.kuba.backend.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.kuba.backend.model.Subject;

import java.util.List;

@Repository
public interface SubjectRepo extends JpaRepository<Subject, Long> {
}
