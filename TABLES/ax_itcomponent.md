# IT Component Table Documentation

**Logical Name:** `ax_itcomponent`
**Display Name:** IT Component
**Primary Key:** `ax_itcomponentid`
**Primary Name Field:** `ax_itcomponentname`
**Description:** Represents IT infrastructure components (hardware, software, platforms)
**Used In:** List pages, detail pages, home dashboard

## Fields

| Display Name                            | Logical Name                     | Data Type              |
| --------------------------------------- | -------------------------------- | ---------------------- |
| Active Date                             | ax_activedate                    | Date only              |
| Alias                                   | ax_alias                         | Single line of text    |
| Contract                                | ax_contract                      | Lookup                 |
| Description                             | ax_description                   | Multiple lines of text |
| End Of Life Date                        | ax_endoflifedate                 | Date only              |
| Hosting Description                     | ax_hostingdescription            | Multiple lines of text |
| Hosting Type                            | ax_hostingtype                   | Choice                 |
| IT Component                            | ax_itcomponentid                 | Unique identifier      |
| IT Component Name (Primary name column) | ax_itcomponentname               | Single line of text    |
| Parent Application                      | ax_parentapplication             | Lookup                 |
| Phase In Date                           | ax_phaseindate                   | Date only              |
| Phase Out Date                          | ax_phaseoutdate                  | Date only              |
| Plan Date                               | ax_plandate                      | Date only              |
| Provider                                | ax_provider                      | Lookup                 |
| SSO Provider                            | ax_ssoprovider                   | Single line of text    |
| SSO Status                              | ax_ssostatus                     | Choice                 |
| Subtype                                 | ax_subtype                       | Choice                 |
| Technical Fit                           | ax_technicalfit                  | Choice                 |
| Technical Fit Description               | ax_technicalfitdescription       | Multiple lines of text |
| Time Classification                     | ax_timeclassification            | Choice                 |
| Time Classification Description         | ax_timeclassificationdescription | Multiple lines of text |


## Relationship (connection) tables for IT Components (N:N)

These intersect tables are listed in `TABLES_AND_LOGICAL_NAMES.md` and are the logical names used for N:N connections.

| Connection (IT Component ↔ Related) | Intersect table (logical name) | Related table | Related PK | Related name field |
|---|---|---|---|---|
| IT Component ↔ Application | `ax_application_ax_itcomponent` | `ax_application` | `ax_applicationid` | `ax_name` |
| IT Component ↔ Business Capability | `ax_businesscapability_ax_itcomponent` | `ax_businesscapability` | `ax_businesscapabilityid` | `ax_businesscapability1` |
| IT Component ↔ Business Context | `ax_itcomponent_ax_businesscontext` | `ax_businesscontext` | `ax_businesscontextid` | `ax_businesscontextname` |
| IT Component ↔ Interface | `ax_itcomponent_ax_interface` | `ax_interface` | `ax_interfaceid` | `ax_interfacename` |
| IT Component ↔ Organisation | `ax_itcomponent_ax_organisation` | `ax_organisation` | `ax_organisationid` | `ax_organisationname` |
| IT Component ↔ Tech Category | `ax_itcomponent_ax_techcategory` | `ax_techcategory` | `ax_techcategoryid` | `ax_name` |
| IT Component ↔ Tech Capability | `ax_itcomponent_ax_techcapability` | `ax_techcapability` | `ax_techcapabilityid` | `ax_techcapability1` |

### IT Component Relationships
- **Many-to-Many:**
  - Applications (via `ax_application_ax_itcomponent`)
  - Business Capabilities (via `ax_businesscapability_ax_itcomponent`)
  - Business Contexts (via `ax_itcomponent_ax_businesscontext`)
  - Interfaces (via `ax_itcomponent_ax_interface`)
  - Organisations (via `ax_itcomponent_ax_organisation`)
  - Tech Categories (via `ax_itcomponent_ax_techcategory`)
  - Tech Capabilities (via `ax_itcomponent_ax_techcapability`)
- **Many-to-One:**
  - Provider (via `ax_provider` lookup)