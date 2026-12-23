# rStats Studio project format

The `.rstatsproj` file is a JSON project snapshot. Schema version 1 contains the dataset, Notebook records, locale preference, bounded undo/redo history, dataset audit log, software metadata, and import provenance.

## Manifest

New exports include a manifest with the dataset ID/revision, row and variable counts, Notebook block count, export timestamp, and distinct engine names/versions. The parser validates these values against the payload. Older schema-v1 files without a manifest remain readable.

## Notebook records

- `formulaColumns` (from 2026-12): the columns that the formulas in `options` name, `[{ id, alias, name, label }]`. The regressions write columns by position (`v1`, `v2`, …) and the generated analyses by name; this says which column each one was. Records without it take the columns from `datasetVersions` or from the positions in `inputSnapshot` (`columnPositions`). When neither can tell, the formula is not calculated.
- `dependencies.models` (from 2026-12): `[{ id, key }]`, the records whose fitted models were used, and what they were then. Records without it compare the times of the calculations.
- Numbers that JSON cannot hold are written as `{ "$number": "Infinity" }`, `"-Infinity"` or `"NaN"` in `notebook` and `reports`. Earlier files hold `null` in their place and are read as they are. The checksum is of the file as written.
- `options` without `coxEventValue` or `survivalEventValue` (saved before the event could be chosen) mean that 1 is the event.

## Integrity checksum

New exports include an `fnv1a-64` checksum over a canonical JSON representation of the project payload (excluding the checksum field itself). The parser rejects a payload whose checksum or manifest is inconsistent.

This checksum detects accidental corruption; it is **not** a cryptographic signature, authenticity proof, encryption, or access control. Project files may contain sensitive research data and must be stored and shared accordingly. No data is sent to an external project service.

## Compatibility

- Unversioned legacy dataset snapshots are migrated to schema version 1 with stable IDs.
- Existing schema-v1 files without manifest/checksum remain readable.
- Unknown future schema versions are rejected without overwriting the original localStorage value.
- Imported analysis records preserve their original engine version and input snapshot for replay/comparison.
