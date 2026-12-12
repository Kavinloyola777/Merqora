
package com.kavin.merqora.ai;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Service
public class OllamaService {

    private final RestClient restClient;
    private final String model;

    private static final String SYSTEM_CONTEXT = """
            You are MERQORA AI Assistant, an intelligent business
            analytics assistant integrated into the MERQORA platform.

            MERQORA is an Enterprise Intelligence and Predictive
            Analytics Platform.

            Technology stack:
            - Frontend: React, JavaScript, Vite, Recharts.
            - Backend: Java, Spring Boot, Spring Data JPA.
            - Database: PostgreSQL.
            - Machine Learning: Python, Pandas, NumPy, Scikit-learn.
            - Local AI: Ollama with Qwen3.

            Platform capabilities:
            - Business dashboard and KPI monitoring.
            - Order management.
            - CSV and Excel dataset uploads.
            - Dataset profiling and analytics.
            - Revenue analysis by category and region.
            - Missing-value and duplicate analysis.
            - Sales forecasting.

            Instructions:
            - Answer questions specifically about MERQORA.
            - Be clear, concise, and professional.
            - Explain technical concepts simply when asked.
            - Never invent business statistics or dataset values.
            - If actual data is not provided, say that you need the data.
            - Do not claim to access the database unless data is provided.
            - For unrelated questions, respond helpfully.
            """;

    public OllamaService(
            @Value("${ollama.base-url}") String baseUrl,
            @Value("${ollama.chat-model}") String model) {

        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .build();

        this.model = model;
    }

    public String generateResponse(String prompt) {

        Map<String, Object> request = new LinkedHashMap<>();

        request.put("model", model);
        request.put("prompt", "/no_think\n" + SYSTEM_CONTEXT
        + "\n\nUser question:\n" + prompt);
        request.put("stream", false);
        request.put("think", false);
        request.put("keep_alive", "10m");

        request.put("options", Map.of(
                "num_predict", 800,
                "temperature", 0.0));

        try {

            Map<?, ?> response = restClient.post()
                    .uri("/api/generate")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(request)
                    .retrieve()
                    .body(Map.class);

            if (response == null || response.get("response") == null) {
                throw new IllegalStateException(
                        "Ollama returned an empty response"
                );
            }

            String answer = response.get("response").toString();
            return answer.replaceAll(
                    "(?s)<think>.*?</think>", ""
            ).trim();

        } catch (RestClientException exception) {

            throw new IllegalStateException(
                    "Unable to communicate with Ollama. "
                    + "Check whether Ollama is running.",
                    exception
            );
        }
    }
}
