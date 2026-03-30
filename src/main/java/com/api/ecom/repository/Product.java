package com.api.ecom.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Repository for Product entity.
 * Contains useful derived query methods used by service/controllers.
 *
 * Note: JpaRepository already exposes common methods such as findById, findAll, save, deleteById, etc.
 * Some methods below are convenience derived queries tailored to the project's Product fields.
 */
@Repository
public interface Product extends JpaRepository<Product, Long> {
    /**
     * Search products by title (case-insensitive, contains).
     */
    List<Product> findByTitleContainingIgnoreCase(String q);

    /**
     * Optional explicit declaration for find by id. (JpaRepository already provides this.)
     */
    Optional<Product> findById(Long id);

    /**
     * Find the single most recently updated product.
     */
    Product findTopByOrderByUpdatedAtDesc();

    /**
     * Find the top 10 most recently updated products.
     */
    List<Product> findTop10ByOrderByUpdatedAtDesc();

    /**
     * Find all products for a given category id.
     * This assumes the Product entity has a field named `categoryId` (String).
     * If you later change Product to reference a Category entity, update this signature accordingly.
     */
    List<Product> findByCategoryId(String categoryId);

    /**
     * Find products by category id with price between min and max (inclusive).
     * Uses the `price` field defined on Product (Integer in current model).
     */
    List<Product> findByCategoryIdAndPriceBetween(
        String categoryId,
        Integer minPrice,
        Integer maxPrice
    );

    /**
     * Find products by category id and active status.
     */
    List<Product> findByCategoryIdAndIsActive(
        String categoryId,
        Boolean isActive
    );

    /**
     * Pageable version to fetch products of a category with pagination & sorting support.
     */
    Page<Product> findByCategoryId(String categoryId, Pageable pageable);
}
