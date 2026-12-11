# Architecture

## Overview

rStats Studio is a static, client-side statistical workbench. The current prototype is a single-page HTML application with inline CSS and a native JavaScript module. It can be hosted on GitHub Pages without a build step or application server.

## Statistical engine

The app imports the pinned `@numero-uno-jpn/rstats@1.43.0` browser bundle from jsDelivr. The rStats.js repository is a read-only dependency: this project does not copy, modify, or commit files to it. Update the pinned version deliberately and verify each adapter against the corresponding public API.

## Worksheets

- Data: editable tabular data and CSV import.
- Descriptives: numeric summaries and quantiles.
- T-Tests: independent-samples Welch and Student tests.
- ANOVA: one-way analysis of variance.
- Nonparametric: Wilcoxon rank-sum for two groups and Kruskal-Wallis for more groups.
- Correlation: Pearson correlation.
- Regression: simple linear regression.
- Frequencies: categorical frequency tables.

## Data handling

Data is held in page memory and is not sent to an application server. The CSV reader supports common delimited text and quoted fields. Project persistence, richer import formats, missing-data controls, and advanced variable metadata are future work.

## Internationalisation

UI strings are stored in locale dictionaries in the module. English is the fallback. The initial interface exposes English, Japanese, Simplified Chinese, and Korean; translations can be expanded without changing analysis adapters.

## Analysis adapters

Keep statistical calculations in rStats.js when a matching public API exists. A UI-only operation such as a frequency count is implemented locally and identified as such in the result notes. Before adding an analysis to the workbench, verify the function signature, result fields, missing-value behaviour, and output against the pinned release.
