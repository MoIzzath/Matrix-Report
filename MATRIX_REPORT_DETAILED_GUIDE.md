# Matrix Report PCF - Detailed Implementation Guide

This document describes the current Matrix Report PCF implementation end to end so you can reuse the same pattern for other report families (for example, Landscape report).

## 1. Purpose and Scope

The Matrix Report PCF is a single deployable control that handles:

1. Report listing and management (saved reports)
2. Report creation
3. Report detail rendering (matrix view)
4. Configuration persistence and restore

It uses Dataverse Web API directly (no dataset binding for runtime data).

## 2. Current Dataverse Contract

### 2.1 Report metadata table

Table: `ax_reportlist`

Fields used:
- `ax_reportlistid` (PK)
- `ax_reportname`
- `ax_reporttype` (display label)
- `ax_reporttypelogicalname` (entity logical name)
- `ax_reportcategory` (now always written as `Matrix Report`)
- `ax_description`
- `ax_configuration` (JSON configuration)

### 2.2 Source entity tables (matrix data)

Current default matrix entity types in code:
- `ax_application`
- `ax_businesscapability`
- `ax_itcomponent`

Each type is configured in `DEFAULT_MATRIX_VIEWS` in `Report/index.ts`.

## 3. File Structure

Main files:
- `Report/index.ts`: full UI + logic + Dataverse integration
- `Report/css/Report.css`: layout/styling for all states
- `Report/ControlManifest.Input.xml`: PCF inputs and features
- `Report/strings/Report.1033.resx`: display strings

Support docs:
- `TABLES/*.md` for entity field and relationship mapping
- `REPORT_GUIDE.md` (earlier summary)

## 4. Manifest Inputs and Runtime Parameters

Defined inputs in `Report/ControlManifest.Input.xml`:
- `PageType` (`Selector` / `Report`)
- `MatrixKey` (which matrix type to open)
- `ReportId` (saved report record id for config load/save)
- `LayoutMode`
- `DisplayColumn`
- `ViewChoiceOrder`

Important behavior:
- `ReportId` present => saved report mode (configuration can be loaded/saved to Dataverse)
- `ReportId` absent => default report mode

## 5. UI Pages and Layout Model

The control uses one component with internal mode state.

### 5.1 View state machine

Primary mode:
- `selector`
- `report`

Selector sub-mode:
- `list` (saved reports list)
- `create` (new report form)

Key state vars in `Report/index.ts`:
- `_viewMode: "selector" | "report"`
- `_selectorPageMode: "list" | "create"`

### 5.2 Effective pages

1. **Main page (Saved Reports list)**
   - Header title (`Matrix`)
   - `New Report` button
   - Saved report cards (4-column desktop grid)
   - Default report tiles are currently hidden by UI decision

2. **Create Report page**
   - Title (`New Matrix Report`)
   - Form fields:
     - Report Name
     - Report Type (from hardcoded matrix view definitions)
     - Description
   - Actions: Save / Cancel

3. **Report Detail page**
   - Report title (saved name if available)
   - Toolbar:
     - Back to Matrix Views
     - Configure Matrix
     - Filter
     - Save Configuration
     - More
   - Matrix table with legend

## 6. Navigation Flows

### 6.1 Main -> Create
- Trigger: `New Report`
- Effect: `_selectorPageMode = "create"`

### 6.2 Create -> Detail
- Trigger: Save
- Dataverse `createRecord` on `ax_reportlist`
- Immediate navigation to report detail using report key + created id

### 6.3 Main -> Detail (saved report card)
- Trigger: click saved report card
- Uses saved record data:
  - typeKey (resolved from logical name)
  - reportId
  - reportName

### 6.4 Detail -> Main
- Trigger: Back button or Save Configuration completion
- Returns to selector list mode

## 7. Data Read/Write Operations

## 7.1 Saved report list fetch

Called in selector list mode:

```ts
retrieveMultipleRecords(
  "ax_reportlist",
  "?$select=ax_reportlistid,ax_reportname,ax_reporttype,ax_reporttypelogicalname,ax_description"
)
```

List rendering normalizes report type from logical name to internal matrix key.

## 7.2 Create report (from create form)

Writes:
- `ax_reportname`
- `ax_reporttype`
- `ax_reporttypelogicalname` (entity logical name)
- `ax_reportcategory = "Matrix Report"`
- `ax_description`

## 7.3 Save configuration (detail page)

If `ReportId` exists:
- updates that record with JSON in `ax_configuration`

If `ReportId` does not exist (default flow):
- prompts for report name
- creates a new `ax_reportlist` record with config JSON
- sets `ax_reportcategory = "Matrix Report"`

## 7.4 Delete report

Saved report card shows trash icon on hover.
Delete call:

```ts
deleteRecord("ax_reportlist", reportId)
```

## 8. Configuration Persistence Model

Current TypeScript model:

```ts
interface ReportConfiguration {
  xAxis: string;
  yAxis: string;
  selectedView: string;
  filters: {
    field: string;
    operator: string;
    value: unknown;
  }[];
}
```

Stored in `ax_configuration` as JSON.

### 8.1 Load behavior
- On detail page open with `ReportId`:
  - retrieves `ax_configuration, ax_reportname`
  - parses JSON safely
  - applies axis/view/filter state
  - if invalid/empty config => defaults remain

### 8.2 Save behavior
- Builds current state from:
  - selected X/Y
  - selected view column
  - active filter selections

## 9. Matrix Data Pipeline

For active matrix type:

1. Resolve entity config from `DEFAULT_MATRIX_VIEWS`
2. Query entity records via Web API
3. Build column options and defaults
4. Build matrix cell model (`rowLabels`, `colLabels`, `cells`)
5. Render legend + table

No dataset dependency for the matrix runtime.

## 10. Relationship Axes (Current Implementation)

Relationship axis options are grouped in Configure dropdown:
- `Relationships`
- `Fields`

Implemented for:
- Application
- Business Capability
- IT Component

### 10.1 Relationship mapping strategy

For each relationship option:
1. Read intersect table
2. Map source record id -> related ids
3. Query related table names
4. Map source record id -> related names
5. Use names as axis values

ID normalization is applied (brace/case normalization) and lookup values support `_<logical>_value` shape.

## 11. Default vs Saved Separation

Current behavior:
- Saved reports are sourced from `ax_reportlist`
- Default tiles are UI-hidden on main page
- Config saves from default-like flow create a new saved report entry

This prevents accidental mutation of a shared default report concept.

## 12. Styling and Layout Decisions

Key CSS patterns:
- Tokenized theme variables (`--ax-*`)
- Fixed 4-column saved report grid on desktop
- Responsive breakpoints for smaller screens
- Hover-only delete affordance in saved cards

## 13. How to Replicate for Another Report Family (Landscape)

Use this checklist.

1. **New table contract**
   - Reuse `ax_reportlist` with different `ax_reportcategory` (for example `Landscape Report`)

2. **Create new view definitions**
   - Add entries similar to `DEFAULT_MATRIX_VIEWS` for landscape entities

3. **Category partitioning (recommended)**
   - Filter `ax_reportlist` fetch by `ax_reportcategory`
   - Keep matrix and landscape reports separated in list page

4. **Reuse page state machine**
   - Keep `selector(list/create)` + `report`

5. **Reuse configuration model pattern**
   - Save JSON in `ax_configuration`
   - If landscape needs extra options, extend config model with backward-compatible fields

6. **Relationship support**
   - Add relationship constants from `TABLES/*.md`
   - Hook into relationship option resolver by report key

7. **Save flows**
   - Ensure create and save-configuration paths stamp correct `ax_reportcategory`

8. **Manifest inputs**
   - Keep `ReportId`, `MatrixKey`, and `PageType`
   - Optionally add category input if one PCF should render multiple report families

## 14. Operational Notes

- Republish PCF after changes; host caching can show stale UI/logic.
- If relationship axes appear blank:
  - validate intersect logical names
  - validate intersect lookup field names
  - validate related name field logical names

## 15. Suggested Next Improvement

For scalable multi-report-family reuse:
- add a manifest input like `ReportCategory`
- filter saved report list by that category
- stamp new records with that category

This allows one PCF codebase to serve Matrix, Landscape, and future report categories cleanly.

---

Last updated: current workspace state in `d:\Vantage Forward\AlignX\Reports\Mat Report Nav`.
