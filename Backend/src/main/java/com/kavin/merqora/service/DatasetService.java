
package com.kavin.merqora.service;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;
import com.kavin.merqora.entity.Dataset;
import com.kavin.merqora.repository.DatasetRepository;

@Service
public class DatasetService {

    private final DatasetRepository datasetRepository;
    private final ObjectMapper objectMapper;

    public DatasetService(
            DatasetRepository datasetRepository,
            ObjectMapper objectMapper) {
        this.datasetRepository = datasetRepository;
        this.objectMapper = objectMapper;
    }

    public Dataset saveDataset(String filename,String fileType,List<Map<String, String>> rows) throws JacksonException  {

        Dataset dataset = new Dataset();

        dataset.setDatasetName(filename);
        dataset.setFileType(fileType);
        dataset.setTotalRows(rows.size());
        dataset.setTotalColumns(
            rows.isEmpty() ? 0 : rows.get(0).size()
        );
        dataset.setDatasetContent(
            objectMapper.writeValueAsString(rows)
        );

        return datasetRepository.save(dataset);
    }


    public List<Dataset> getAllDatasets() {
        return datasetRepository.findAll();
    }

    public Dataset getDatasetById(Long id) {
        return datasetRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Dataset not found with ID: " + id
                ));
    }

    public void deleteDataset(Long id) {
        if (!datasetRepository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Dataset not found with ID: " + id
            );
        }

        datasetRepository.deleteById(id);
    }
}
