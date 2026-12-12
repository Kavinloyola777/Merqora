
package com.kavin.merqora.ai;

import java.util.Map;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final OllamaService ollamaService;
    private final RagService ragService;

    public AiController(OllamaService ollamaService, RagService ragService) {
        this.ollamaService = ollamaService;
        this.ragService = ragService;
    }


    @PostMapping("/test")
    public Map<String, String> testAI(@RequestBody Map<String, String> request) {

        String prompt = request.get("prompt");

        if (prompt == null || prompt.isBlank()) {
            throw new IllegalArgumentException("Prompt cannot be empty");
        }

        String response = ollamaService.generateResponse(prompt);

        return Map.of("response", response);
    }

    @PostMapping("/index/{datasetId}")
    public Map<String, Object> indexDataset(
            @org.springframework.web.bind.annotation.PathVariable Long datasetId)
            throws tools.jackson.core.JacksonException {

        int chunks = ragService.indexDataset(datasetId);

        return Map.of(
                "message", "Dataset indexed successfully",
                "datasetId", datasetId,
                "chunksCreated", chunks
        );
    }

    @PostMapping("/ask/{datasetId}")
    public Map<String, String> askDataset(
            @org.springframework.web.bind.annotation.PathVariable Long datasetId,
            @RequestBody Map<String, String> request) {

        String prompt = request.get("prompt");

        if (prompt == null || prompt.isBlank()) {
            throw new IllegalArgumentException("Prompt cannot be empty");
        }

        List<String> relevantChunks =
                ragService.searchSimilarChunks(datasetId, prompt);

        if (relevantChunks.isEmpty()) {
            return Map.of(
                    "response",
                    "No relevant information found in this dataset."
            );
        }

        String context = String.join("\n", relevantChunks);

        String question = """
        You are MERQORA, a business analytics assistant.

        Answer the user's question using ONLY the provided dataset context.

        STRICT RULES:
        - Return only the final answer.
        - Never include reasoning, thinking, steps, or internal notes.
        - Never repeat the user's instructions.
        - Do not invent currency symbols or units.
        - Do not list individual rows unless requested.
        - Verify arithmetic before reporting totals.
        - Keep the answer concise and structured.

        Dataset Context:
        %s

        User Question:
        %s

        Final Answer:
        """.formatted(context, prompt);

        String answer = ollamaService.generateResponse(question);

        return Map.of("response", answer);
    }
}
