
package com.kavin.merqora.upload;

import java.io.IOException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class DatasetExcelParser {

    public List<Map<String, String>> parseExcel(MultipartFile file)
            throws IOException {

        List<Map<String, String>> rows = new ArrayList<>();

        try (Workbook workbook =
                     WorkbookFactory.create(file.getInputStream())) {

            Sheet sheet = workbook.getSheetAt(0);

            Row headerRow = sheet.getRow(0);

            if (headerRow == null) {
                throw new IllegalArgumentException(
                    "Excel file does not contain a header row"
                );
            }

            DataFormatter formatter = new DataFormatter();

            List<String> headers = new ArrayList<>();

            for (int i = 0; i < headerRow.getLastCellNum(); i++) {
                headers.add(formatter.formatCellValue(
                    headerRow.getCell(i)
                ));
            }

            for (int i = 1; i <= sheet.getLastRowNum(); i++) {

                Row currentRow = sheet.getRow(i);

                if (currentRow == null) {
                    continue;
                }

                Map<String, String> rowData = new LinkedHashMap<>();

                for (int j = 0; j < headers.size(); j++) {

                    String value = formatter.formatCellValue(
                        currentRow.getCell(j)
                    );

                    rowData.put(headers.get(j), value);
                }

                rows.add(rowData);
            }
        }

        return rows;
    }
}
