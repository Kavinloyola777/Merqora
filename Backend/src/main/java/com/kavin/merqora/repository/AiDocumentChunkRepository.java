
package com.kavin.merqora.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.kavin.merqora.entity.AiDocumentChunk;

public interface AiDocumentChunkRepository
        extends JpaRepository<AiDocumentChunk, Long> {

    List<AiDocumentChunk> findByDatasetId(Long datasetId);

    void deleteByDatasetId(Long datasetId);
}
