package com.api.ecom.repository;

import com.api.ecom.model.Category;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    // Standard CRUD methods come from JpaRepository
    // Custom derived queries (Spring generates SQL automatically)
    Optional<Category> findByName(String name);
    boolean existsByName(String name);
    List<Category> findByDescriptionContaining(String text);
    List<Category> findByNameIgnoreCase(String name);
    List<Category> findAllByOrderByNameAsc();
    long countByName(String name);
    void deleteByName(String name);
}
