package com.kavin.merqora.analytics;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;

@Service
public class DatasetAnalyticsService {

    // 1. Detect numeric and categorical columns
    public Map<String, Object> detectColumns(
            List<Map<String, String>> rows) {

        List<String> numericColumns = new ArrayList<>();
        List<String> categoricalColumns = new ArrayList<>();

        if (rows == null || rows.isEmpty()) {
            return Map.of(
                    "numericColumns", numericColumns,
                    "categoricalColumns", categoricalColumns
            );
        }

        for (String column : rows.get(0).keySet()) {

            boolean isNumeric = true;
            boolean hasValue = false;

            for (Map<String, String> row : rows) {

                String value = row.get(column);

                if (value == null || value.isBlank()) {
                    continue;
                }

                hasValue = true;

                try {
                    Double.parseDouble(value.trim());
                } catch (NumberFormatException exception) {
                    isNumeric = false;
                    break;
                }
            }

            if (isNumeric && hasValue) {
                numericColumns.add(column);
            } else {
                categoricalColumns.add(column);
            }
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("numericColumns", numericColumns);
        result.put("categoricalColumns", categoricalColumns);

        return result;
    }


    // 2. Calculate numeric statistics
    public Map<String, Map<String, Double>> calculateNumericStatistics(
            List<Map<String, String>> rows) {

        Map<String, Map<String, Double>> statistics =
                new LinkedHashMap<>();

        if (rows == null || rows.isEmpty()) {
            return statistics;
        }

        @SuppressWarnings("unchecked")
        List<String> numericColumns = (List<String>)
                detectColumns(rows).get("numericColumns");

        for (String column : numericColumns) {

            double sum = 0;
            double min = Double.MAX_VALUE;
            double max = -Double.MAX_VALUE;
            int count = 0;

            for (Map<String, String> row : rows) {

                String value = row.get(column);

                if (value == null || value.isBlank()) {
                    continue;
                }

                double number = Double.parseDouble(value.trim());

                sum += number;
                min = Math.min(min, number);
                max = Math.max(max, number);
                count++;
            }

            if (count > 0) {

                Map<String, Double> columnStats =
                        new LinkedHashMap<>();

                columnStats.put("sum", sum);
                columnStats.put("average", sum / count);
                columnStats.put("minimum", min);
                columnStats.put("maximum", max);

                statistics.put(column, columnStats);
            }
        }

        return statistics;
    }


    // 3. Calculate categorical frequencies
    public Map<String, Map<String, Integer>> calculateCategoricalStatistics(
            List<Map<String, String>> rows) {

        Map<String, Map<String, Integer>> statistics =
                new LinkedHashMap<>();

        if (rows == null || rows.isEmpty()) {
            return statistics;
        }

        @SuppressWarnings("unchecked")
        List<String> categoricalColumns = (List<String>)
                detectColumns(rows).get("categoricalColumns");

        for (String column : categoricalColumns) {

            Map<String, Integer> frequencies =
                    new LinkedHashMap<>();

            for (Map<String, String> row : rows) {

                String value = row.get(column);

                if (value == null || value.isBlank()) {
                    continue;
                }

                String category = value.trim();

                frequencies.put(
                        category,
                        frequencies.getOrDefault(category, 0) + 1
                );
            }

            statistics.put(column, frequencies);
        }

        return statistics;
    }


    // 4. Detect missing values
    public Map<String, Integer> detectMissingValues(
            List<Map<String, String>> rows) {

        Map<String, Integer> missingValues =
                new LinkedHashMap<>();

        if (rows == null || rows.isEmpty()) {
            return missingValues;
        }

        for (String column : rows.get(0).keySet()) {

            int missingCount = 0;

            for (Map<String, String> row : rows) {

                String value = row.get(column);

                if (value == null || value.isBlank()) {
                    missingCount++;
                }
            }

            missingValues.put(column, missingCount);
        }

        return missingValues;
    }


    // 5. Calculate missing-value percentages
    public Map<String, Double> calculateMissingValuePercentages(
            List<Map<String, String>> rows) {

        Map<String, Double> percentages =
                new LinkedHashMap<>();

        if (rows == null || rows.isEmpty()) {
            return percentages;
        }

        Map<String, Integer> missingValues =
                detectMissingValues(rows);

        for (Map.Entry<String, Integer> entry
                : missingValues.entrySet()) {

            double percentage =
                    (entry.getValue() * 100.0) / rows.size();

            percentages.put(entry.getKey(), percentage);
        }

        return percentages;
    }


    // 6. Detect duplicate rows
    public int detectDuplicateRows(
            List<Map<String, String>> rows) {

        if (rows == null || rows.isEmpty()) {
            return 0;
        }

        Set<Map<String, String>> uniqueRows =
                new HashSet<>();

        int duplicateCount = 0;

        for (Map<String, String> row : rows) {

            if (!uniqueRows.add(row)) {
                duplicateCount++;
            }
        }

        return duplicateCount;
    }


    // 7. Calculate revenue grouped by a column
    private Map<String, Double> calculateRevenueByField(
            List<Map<String, String>> rows,
            String field) {

        Map<String, Double> revenue =
                new LinkedHashMap<>();

        if (rows == null || rows.isEmpty()) {
            return revenue;
        }

        for (Map<String, String> row : rows) {

            String name = row.get(field);
            String amount = row.get("Total Amount");

            if (name == null || name.isBlank()
                    || amount == null || amount.isBlank()) {
                continue;
            }

            try {
                double value = Double.parseDouble(amount.trim());

                String key = name.trim();

                revenue.put(
                        key,
                        revenue.getOrDefault(key, 0.0) + value
                );

            } catch (NumberFormatException exception) {
                // Skip invalid revenue values.
            }
        }

        return revenue;
    }


    // 8. Revenue by category
    public Map<String, Double> calculateRevenueByCategory(
            List<Map<String, String>> rows) {

        return calculateRevenueByField(rows, "Category");
    }


    // 9. Revenue by region
    public Map<String, Double> calculateRevenueByRegion(
            List<Map<String, String>> rows) {

        return calculateRevenueByField(rows, "Region");
    }


    // 10. Top products ranked by revenue
    public Map<String, Double> calculateTopProducts(
            List<Map<String, String>> rows) {

        Map<String, Double> products =
                calculateRevenueByField(rows, "Product");

        Map<String, Double> sortedProducts =
                new LinkedHashMap<>();

        products.entrySet()
                .stream()
                .sorted(Map.Entry.<String, Double>comparingByValue()
                        .reversed())
                .forEach(entry ->
                        sortedProducts.put(
                                entry.getKey(),
                                entry.getValue()
                        )
                );

        return sortedProducts;
    }


    // 11. Generate complete dataset profile
    public Map<String, Object> generateDatasetProfile(
            List<Map<String, String>> rows) {

        Map<String, Object> profile =
                new LinkedHashMap<>();

        profile.put("totalRows",
                rows == null ? 0 : rows.size());

        profile.put("totalColumns",
                rows == null || rows.isEmpty()
                        ? 0 : rows.get(0).size());

        profile.put("columnTypes", detectColumns(rows));

        profile.put("numericStatistics",
                calculateNumericStatistics(rows));

        profile.put("categoricalStatistics",
                calculateCategoricalStatistics(rows));

        profile.put("revenueByCategory",
                calculateRevenueByCategory(rows));

        profile.put("revenueByRegion",
                calculateRevenueByRegion(rows));

        profile.put("topProducts",
                calculateTopProducts(rows));

        profile.put("missingValues",
                detectMissingValues(rows));

        profile.put("missingValuePercentages",
                calculateMissingValuePercentages(rows));

        profile.put("duplicateRows",
                detectDuplicateRows(rows));

        return profile;
    }
}