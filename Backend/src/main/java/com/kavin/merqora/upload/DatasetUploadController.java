
package com.kavin.merqora.upload;

import java.io.IOException;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.kavin.merqora.entity.Dataset;
import com.kavin.merqora.service.DatasetService;

@CrossOrigin(origins="http://localhost:5173")
@RestController
@RequestMapping("/api/datasets")
public class DatasetUploadController {

    private final DatasetCsvParser csvParser;
    private final DatasetExcelParser excelParser;
    private final DatasetService datasetService;

    public DatasetUploadController(
            DatasetCsvParser csvParser,
            DatasetExcelParser excelParser,
            DatasetService datasetService) {
        this.csvParser = csvParser;
        this.excelParser = excelParser;
        this.datasetService = datasetService;
    }

    @PostMapping(
        value = "/upload",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<Map<String, Object>> uploadDataset(
            @RequestParam("file") MultipartFile file) throws IOException {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(
                Map.of("error", "Please select a file")
            );
        }

        String filename = file.getOriginalFilename();

        if (filename == null) {
            return ResponseEntity.badRequest().body(
                Map.of("error", "Invalid filename")
            );
        }

        String lowerFilename = filename.toLowerCase();

        List<Map<String, String>> rows;
        String fileType;

        if (lowerFilename.endsWith(".csv")) {
            rows = csvParser.parseCsv(file);
            fileType = "CSV";
        } else if (lowerFilename.endsWith(".xlsx")) {
            rows = excelParser.parseExcel(file);
            fileType = "XLSX";
        } else {
            return ResponseEntity.status(HttpStatus.UNSUPPORTED_MEDIA_TYPE)
                .body(Map.of("error", "Only CSV and XLSX files are supported"));
        }

        Dataset savedDataset = datasetService.saveDataset(
            filename,
            fileType,
            rows
        );

        return ResponseEntity.ok(
            Map.of(
                "message", "Dataset uploaded and saved successfully",
                "datasetId", savedDataset.getId(),
                "filename", filename,
                "fileType", fileType,
                "totalRows", rows.size(),
                "totalColumns", rows.isEmpty() ? 0 : rows.get(0).size(),
                "data", rows
            )
        );
    }
}
