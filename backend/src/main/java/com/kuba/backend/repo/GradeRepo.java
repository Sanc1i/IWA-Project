//package com.kuba.backend.repo;
//
//import java.util.List;
//
//import org.springframework.data.jpa.repository.JpaRepository;
//import org.springframework.data.jpa.repository.Query;
//import org.springframework.data.repository.query.Param;
//import org.springframework.stereotype.Repository;
//
//import com.kuba.backend.model.Grade;
//
//@Repository
//public interface GradeRepo extends JpaRepository<Grade, Long> {
//    List<Grade> findByStudentId(Long studentId);
//
//    List<Grade> findBySubjectId(Long subjectId);
//
//    List<Grade> findByStudentIdAndSubjectId(Long studentId, Long subjectId);
//
//    @Query("SELECT g FROM Grade g WHERE g.student.user.email = :email")
//    List<Grade> findGradesByStudentEmail(@Param("email") String email);
//
//    @Query("SELECT g FROM Grade g WHERE g.student.id = :studentId AND g.subject.id IN :subjectIds")
//    List<Grade> findByStudentAndSubjects(@Param("studentId") Long studentId, @Param("subjectIds") List<Long> subjectIds);
//}
//

package com.kuba.backend.repo;

import com.kuba.backend.model.Grade;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface GradeRepo extends JpaRepository<Grade, Long> {
    List<Grade> findByStudentId(Long studentId);
    List<Grade> findBySubjectId(Long subjectId);
    List<Grade> findByStudentIdAndSubjectId(Long studentId, Long subjectId);

    @Transactional
    @Modifying
    @Query("DELETE FROM Grade g WHERE g.subject.id = :subjectId")
    void deleteBySubjectId(@Param("subjectId") Long subjectId);
}
