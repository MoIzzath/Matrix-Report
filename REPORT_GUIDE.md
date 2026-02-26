# Matrix Report PCF Guide (AlignX)

This document summarizes the current Matrix Report PCF implementation, how it works, and how to extend it with new report types.

## Overview

The PCF control provides two major experiences in a single component:

1. **Report List (Selector) Page**
   - Shows default report tiles (hardcoded)
   - Shows saved reports from Dataverse (`ax_reportlist`)
   - Allows creating a new report and saving it

2. **Report Detail Page**
   - Renders the matrix report UI for a specific report type
   - Supports configuration (X/Y axis, view column, filters)
   - Can persist configuration to Dataverse for saved reports

This is **not** a dataset control; data is retrieved via `context.webAPI` using entity logical names.

## Dataverse Table

**Table:** `ax_reportlist`

Columns:
- `ax_reportlistid` (Primary Key)
- `ax_reportname` (Primary Name)
- `ax_reporttype` (Text label for display)
- `ax_reporttypelogicalname` (Logical name of the source entity)
- `ax_description` (Multi-line text)
- `ax_configuration` (Multi-line text, JSON config)

## Key Files

- `Report/index.ts` – main PCF logic
- `Report/css/Report.css` – UI styles
- `Report/ControlManifest.Input.xml` – inputs and metadata
- `Report/strings/Report.1033.resx` – UI strings

## Routing & Page Modes

The component uses a single PCF with **internal view modes**:

- `selector` ? list page (default)
- `report` ? report detail view

Additionally, selector has a sub-mode:

- `list` ? show default + saved reports
- `create` ? show report creation form only

These are controlled in `Report/index.ts`:

- `_viewMode: "selector" | "report"`
- `_selectorPageMode: "list" | "create"`

## Default Reports

Default reports are **hardcoded** in `DEFAULT_MATRIX_VIEWS`.

Example entry:

```ts
{
  key: "application",
  title: "Application",
  description: "Matrix view of applications...",
  entityName: "ax_application",
  primaryId: "ax_applicationid",
  columns: [ ... ],
  displayCandidates: [ ... ],
  yAxisCandidates: [ ... ],
  xAxisCandidates: [ ... ],
  viewCandidates: [ ... ],
}
```

To add a new default report:
1. Add a new object to `DEFAULT_MATRIX_VIEWS`
2. Ensure `entityName`, `primaryId`, and `columns` are correct
3. Add reasonable X/Y/View candidates for automatic defaults

## Saved Reports (Report List Page)

### Fetching

Saved reports are loaded using:

```ts
context.webAPI.retrieveMultipleRecords(
  "ax_reportlist",
  "?$select=ax_reportlistid,ax_reportname,ax_reporttype,ax_reporttypelogicalname,ax_description"
);
```

### Rendering

Saved reports render as cards. Each card uses:
- title = `ax_reportname`
- badge = `ax_reporttype`
- delete icon (hover only)

### Delete

A trash icon appears on hover and deletes the record:

```ts
await context.webAPI.deleteRecord("ax_reportlist", reportId);
```

## Creating a New Report

The creation form is shown in selector `create` mode.

Inputs:
- Report Name (max 255)
- Report Type (dropdown from hardcoded report types)
- Description (optional)

Save creates the record:

```ts
await context.webAPI.createRecord("ax_reportlist", {
  ax_reportname: name,
  ax_reporttype: type.label,
  ax_reporttypelogicalname: entityName,
  ax_description: description,
});
```

After save, the component immediately navigates into the report detail view for that report.

## Report Type Logical Name

`ax_reporttypelogicalname` now stores the **entity logical name** (e.g. `ax_application`).

When opening a saved report, the control resolves it back to the matrix key by matching:
- `matrix.key` (e.g. `application`)
- or `matrix.entityName` (e.g. `ax_application`)

This keeps legacy records working.

## Report Detail + Configuration

### ReportId input

A new input was added:

```xml
<property name="ReportId" ... of-type="SingleLine.Text" />
```

If `ReportId` is present, the control loads configuration from the matching record.

### Configuration model

```ts
interface ReportConfiguration {
  xAxis: string;
  yAxis: string;
  selectedView: string;
  filters: { field: string; operator: string; value: unknown }[];
}
```

### Save Configuration button

In report mode, a **Save Configuration** button appears only if `ReportId` exists.

Save flow:

```ts
const configJson = JSON.stringify(currentConfiguration);
await context.webAPI.updateRecord("ax_reportlist", reportId, {
  ax_configuration: configJson,
});
```

After save, the UI returns to the main list page (selector mode).

### Load Configuration

When a saved report opens, the control calls:

```ts
context.webAPI.retrieveRecord(
  "ax_reportlist",
  reportId,
  "?$select=ax_configuration,ax_reportname"
);
```

If config JSON exists, it is parsed and applied:
- X axis
- Y axis
- View column
- Filters

If config is empty or invalid, defaults are used.

## UI Notes

Key UI behaviors that were added:
- New Report button uses theme color
- Create form styled as a dedicated page
- Saved report cards show delete icon on hover
- Create form header does not repeat page title
- Report detail page hides selector UI

## Extending with New Report Types

To add a new report type:

1. Add definition in `DEFAULT_MATRIX_VIEWS` with:
   - key (short id, e.g. `infrastructure`)
   - title
   - entityName (Dataverse table logical name)
   - primaryId
   - columns list
2. Include candidates for display/x/y/view
3. Ensure the Dataverse table has at least 2 choice fields if you want axis selections

The new type will automatically:
- appear in the Create Report dropdown
- be saved correctly (logical name in `ax_reporttypelogicalname`)
- open by routing key

## Manifest Inputs

Current input properties:
- `PageType` (Selector/Report)
- `MatrixKey` (default report key)
- `ReportId` (saved report record id)
- `LayoutMode` (Rolled-up/Stacked)
- `DisplayColumn`
- `ViewChoiceOrder`

## Troubleshooting

- If UI changes do not show, republish and clear cache.
- If a saved report does not load config, confirm `ReportId` is being passed to the control.
- If a saved report opens wrong report type, check that `ax_reporttypelogicalname` matches a known entity name.

---

This guide reflects the current state of the Matrix Report PCF as of today.
