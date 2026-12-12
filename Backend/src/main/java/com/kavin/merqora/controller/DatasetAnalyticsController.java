
package com.kavin.merqora.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import com.kavin.merqora.analytics.DatasetAnalyticsService;
import com.kavin.merqora.entity.Dataset;
import com.kavin.merqora.service.DatasetService;

@CrossOrigin(origins="http://localhost:5173")
@RestController
@RequestMapping("/api/datasets")
public class DatasetAnalyticsController {

    private final DatasetAnalyticsService analyticsService;
    private final DatasetService datasetService;
    private final ObjectMapper objectMapper;

    public DatasetAnalyticsController(
            DatasetAnalyticsService analyticsService,
            DatasetService datasetService,
            ObjectMapper objectMapper) {
        this.analyticsService = analyticsService;
        this.datasetService = datasetService;
        this.objectMapper = objectMapper;
    }

    @GetMapping("/{id}/profile")
    public Map<String, Object> getDatasetProfile(
            @PathVariable Long id) throws Exception {

        Dataset dataset = datasetService.getDatasetById(id);

        List<Map<String, String>> rows = objectMapper.readValue(
            dataset.getDatasetContent(),
            new TypeReference<List<Map<String, String>>>() {}
        );

        return analyticsService.generateDatasetProfile(rows);
    }
}
