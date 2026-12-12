
package com.kavin.merqora.ai;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class EmbeddingService {

    private final RestClient restClient;
    private final String embeddingModel;

    public EmbeddingService(
            @Value("${ollama.base-url}") String baseUrl,
            @Value("${ollama.embedding-model:nomic-embed-text}") String embeddingModel) {

        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .build();

        this.embeddingModel = embeddingModel;
    }

    public List<Double> generateEmbedding(String text) {

        Map<String, Object> request = Map.of(
                "model", embeddingModel,
                "prompt", text
        );

        Map<?, ?> response = restClient.post()
                .uri("/api/embeddings")
                .contentType(MediaType.APPLICATION_JSON)
                .body(request)
                .retrieve()
                .body(Map.class);

        if (response == null || !(response.get("embedding") instanceof List<?> values)) {
            throw new IllegalStateException(
                    "Ollama returned an invalid embedding"
            );
        }

        return values.stream()
                .map(value -> ((Number) value).doubleValue())
                .toList();
    }
}

