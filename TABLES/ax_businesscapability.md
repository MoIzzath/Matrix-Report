# Business Capability Table Documentation

**Logical Name:** `ax_businesscapability`
**Display Name:** Business Capability
**Primary Key:** `ax_businesscapabilityid`
**Primary Name Field:** `ax_businesscapability1`
**Description:** Represents business capabilities that applications support
**Used In:** List pages, detail pages, home dashboard

## Fields

| Display Name                              | Logical Name                | Data Type              |
| ----------------------------------------- | --------------------------- | ---------------------- |
| Active                                    | ax_active                   | Date only              |
| Alias                                     | ax_alias                    | Single line of text    |
| Attribute                                 | ax_attribute                | Choice                 |
| Business Capability (Primary name column) | ax_businesscapability1      | Single line of text    |
| Business Capability                       | ax_businesscapabilityid     | Unique identifier      |
| Current Maturity                          | ax_currentmaturity          | Choice                 |
| Delivery                                  | ax_delivery                 | Choice                 |
| Description                               | ax_description              | Multiple lines of text |
| End of Life                               | ax_endoflife                | Date only              |
| Lifecycle Status                          | ax_lifecyclestatus          | Choice                 |
| Maturity Description                      | ax_maturitydescription      | Multiple lines of text |
| Parent Business Capability                | ax_parentbusinesscapability | Lookup                 |
| Phase In                                  | ax_phasein                  | Date only              |
| Phase Out                                 | ax_phaseout                 | Date only              |
| Plan                                      | ax_plan                     | Date only              |
| Strategic Importance                      | ax_strategicimportance      | Choice                 |
| Subtype                                   | ax_subtype                  | Choice                 |
| Target Maturity                           | ax_targetmaturity           | Choice                 |
| Modified On                               | modifiedon                  | Date/Time - System     |
| Created On                                | createdon                   | Date/Time - System     |


## Relationship (connection) tables for Business Capabilities (N:N)

These intersect tables are listed in `TABLES_AND_LOGICAL_NAMES.md` and are the logical names used for N:N connections.

| Connection (Capability ↔ Related) | Intersect table (logical name) | Related table | Related PK | Related name field |
|---|---|---|---|---|
| Business Capability ↔ Application | `ax_application_ax_businesscapability` | `ax_application` | `ax_applicationid` | `ax_name` |
| Business Capability ↔ Organisation | `ax_businesscapability_ax_organisation` | `ax_organisation` | `ax_organisationid` | `ax_organisationname` |
| Business Capability ↔ Business Context | `ax_businesscapability_ax_businesscontex` | `ax_businesscontext` | `ax_businesscontextid` | `ax_businesscontextname` |
| Business Capability ↔ IT Component | `ax_businesscapability_ax_itcomponent` | `ax_itcomponent` | `ax_itcomponentid` | `ax_itcomponentname` |
