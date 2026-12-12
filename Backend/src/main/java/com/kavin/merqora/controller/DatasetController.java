
package com.kavin.merqora.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.kavin.merqora.entity.Dataset;
import com.kavin.merqora.service.DatasetService;

@CrossOrigin(origins="http://localhost:5173")
@RestController
@RequestMapping("/api/datasets")
public class DatasetController {

    private final DatasetService datasetService;

    public DatasetController(DatasetService datasetService) {
        this.datasetService = datasetService;
    }
    @GetMapping
    public List<Dataset> getAllDatasets() {
        return datasetService.getAllDatasets();
    }

    // Get a dataset by ID
    @GetMapping("/{id}")
    public Dataset getDatasetById(@PathVariable Long id) {
        return datasetService.getDatasetById(id);
    }


    @DeleteMapping("/{id}")
    public String deleteDataset(@PathVariable Long id) {
        datasetService.deleteDataset(id);
        return "Dataset deleted successfully";
    }
}
