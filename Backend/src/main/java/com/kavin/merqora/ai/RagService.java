
package com.kavin.merqora.ai;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.kavin.merqora.entity.AiDocumentChunk;
import com.kavin.merqora.entity.Dataset;
import com.kavin.merqora.repository.AiDocumentChunkRepository;
import com.kavin.merqora.service.DatasetService;

import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

@Service
public class RagService {

    private static final int CHUNK_SIZE = 10;

    private final DatasetService datasetService;
    private final AiDocumentChunkRepository chunkRepository;
    private final EmbeddingService embeddingService;
    private final ObjectMapper objectMapper;

    public RagService(
            DatasetService datasetService,
            AiDocumentChunkRepository chunkRepository,
            EmbeddingService embeddingService,
            ObjectMapper objectMapper) {

        this.datasetService = datasetService;
        this.chunkRepository = chunkRepository;
        this.embeddingService = embeddingService;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public int indexDataset(Long datasetId) throws JacksonException {

        Dataset dataset = datasetService.getDatasetById(datasetId);

        List<?> rows = objectMapper.readValue(
                dataset.getDatasetContent(), List.class);

        List<AiDocumentChunk> newChunks = new ArrayList<>();

        for (int start = 0; start < rows.size(); start += CHUNK_SIZE) {

            int end = Math.min(start + CHUNK_SIZE, rows.size());

            StringBuilder content = new StringBuilder();

            for (int i = start; i < end; i++) {
                content.append("Row ")
                        .append(i + 1)
                        .append(": ")
                        .append(objectMapper.writeValueAsString(rows.get(i)))
                        .append("\n");
            }

            String chunkContent = content.toString();

            List<Double> embedding =
                    embeddingService.generateEmbedding(chunkContent);

            AiDocumentChunk chunk = new AiDocumentChunk();
            chunk.setDatasetId(datasetId);
            chunk.setChunkIndex(newChunks.size());
            chunk.setContent(chunkContent);
            chunk.setEmbedding(
                    objectMapper.writeValueAsString(embedding));

            newChunks.add(chunk);
        }

        chunkRepository.deleteByDatasetId(datasetId);
        chunkRepository.saveAll(newChunks);

        return newChunks.size();
    }


    public List<String> searchSimilarChunks(Long datasetId, String question) {

        List<Double> questionEmbedding =
                embeddingService.generateEmbedding(question);

        List<AiDocumentChunk> chunks =
                chunkRepository.findByDatasetId(datasetId);

        return chunks.stream()
                .map(chunk -> Map.entry(
                        chunk.getContent(),
                        cosineSimilarity(
                                questionEmbedding,
                                parseEmbedding(chunk.getEmbedding())
                        )
                ))
                .filter(entry -> entry.getValue() > 0)
                .sorted((a, b) ->
                        Double.compare(b.getValue(), a.getValue()))
                .limit(3)
                .map(Map.Entry::getKey)
                .toList();
    }

    private List<Double> parseEmbedding(String embedding) {
        try {
            return objectMapper.readValue(
                    embedding,
                    objectMapper.getTypeFactory()
                            .constructCollectionType(List.class, Double.class)
            );
        } catch (Exception exception) {
            throw new IllegalStateException(
                    "Unable to read stored embedding", exception);
        }
    }

    private double cosineSimilarity(List<Double> a, List<Double> b) {

        if (a.size() != b.size()) {
            return 0;
        }

        double dotProduct = 0;
        double normA = 0;
        double normB = 0;

        for (int i = 0; i < a.size(); i++) {
            dotProduct += a.get(i) * b.get(i);
            normA += a.get(i) * a.get(i);
            normB += b.get(i) * b.get(i);
        }

        if (normA == 0 || normB == 0) {
            return 0;
        }

        return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
    }

}
