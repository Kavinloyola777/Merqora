
package com.kavin.merqora.upload;

import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class DatasetCsvParser {

    public List<Map<String, String>> parseCsv(MultipartFile file)
            throws IOException {

        List<Map<String, String>> rows = new ArrayList<>();

        try (InputStreamReader reader = new InputStreamReader(
                    file.getInputStream(), StandardCharsets.UTF_8);

             CSVParser parser = CSVFormat.DEFAULT.builder()
                    .setHeader()
                    .setSkipHeaderRecord(true)
                    .get()
                    .parse(reader)) {

            for (CSVRecord record : parser) {

                Map<String, String> row = new LinkedHashMap<>();

                for (String header : parser.getHeaderNames()) {
                    row.put(header, record.get(header));
                }

                rows.add(row);
            }
        }

        return rows;
    }
}
