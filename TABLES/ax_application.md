# Application Table Documentation

**Logical Name:** `ax_application`
**Display Name:** Application
**Primary Key:** `ax_applicationid`
**Primary Name Field:** `ax_name`
**Description:** Represents applications in the enterprise architecture
**Used In:** List pages, detail pages, home dashboard

## Fields

| Display Name                     | Logical Name                      | Field Type             |
| -------------------------------- | --------------------------------- | ---------------------- |
| 6R Priority                      | ax_rpriority                      | Choice                 |
| 6R Risk / Complexity             | ax_rriskcomplexity                | Choice                 |
| 6R Strategy                      | ax_rstrategy                      | Choice                 |
| 6R Strategy Description          | ax_rstrategydescription           | Multiple lines of text |
| Active                           | ax_active                         | Date only              |
| Alias                            | ax_alias                          | Single line of text    |
| Application ID                   | ax_applicationid                  | Unique identifier      |
| Business Criticality             | ax_businesscriticality            | Choice                 |
| Business Criticality Description | ax_businesscriticalitydescription | Multiple lines of text |
| Description                      | ax_description                    | Multiple lines of text |
| End of Life                      | ax_endoflife                      | Date only              |
| Functional Fit                   | ax_functionalfit                  | Choice                 |
| Functional Fit Description       | ax_functionalfitdescription       | Multiple lines of text |
| Hosting Type                     | ax_hostingtype                    | Choice                 |
| Hosting Type Description         | ax_hostingtypedescription         | Multiple lines of text |
| External ID                      | ax_externalid                     | Single line of text    |
| Lifecycle Status                 | ax_lifecyclestatus                | Choice                 |
| Name (Primary name column)       | ax_name                           | Single line of text    |
| Parent Application               | ax_parentapplication              | Lookup                 |
| Phase In                         | ax_phasein                        | Date only              |
| Phase Out                        | ax_phaseout                       | Date only              |
| Plan                             | ax_plan                           | Date only              |
| Provider                         | ax_provider                       | Lookup                 |
| Release                          | ax_release                        | Single line of text    |
| SSO Availability                 | ax_ssoavailability                | Choice                 |
| SSO Implementation Status        | ax_ssoimplementationstatus        | Choice                 |
| SSO Provider                     | ax_ssoprovider                    | Single line of text    |
| Subtype                          | ax_subtype                        | Choice                 |
| Technical Fit                    | ax_technicalfit                   | Choice                 |
| Technical Fit Description        | ax_technicalfitdescription        | Multiple lines of text |
| TIME                             | ax_time                           | Choice                 |
| TIME Description                 | ax_timedescription                | Multiple lines of text |
| Modified On                      | modifiedon                        | Date/Time - System     |
| Created On                       | createdon                         | Date/Time - System     |
| Owner                            | ownerid                           | Lookup to systemuser   |

## Relationship (connection) tables for Applications (N:N)

These are the intersect tables used to connect Applications to other entities in the Landscape report (and in AlignX generally).

| Connection (Application ↔ Related) | Intersect table (logical name) | Related table | Related PK | Related name field |
|---|---|---|---|---|
| Application ↔ Business Capability | `ax_application_ax_businesscapability` | `ax_businesscapability` | `ax_businesscapabilityid` | `ax_businesscapability1` |
| Application ↔ Organisation | `ax_application_ax_organisation` | `ax_organisation` | `ax_organisationid` | `ax_organisationname` |
| Application ↔ IT Component | `ax_application_ax_itcomponent` | `ax_itcomponent` | `ax_itcomponentid` | `ax_itcomponentname` |
| Application ↔ Business Context | `ax_businesscontext_ax_application` | `ax_businesscontext` | `ax_businesscontextid` | `ax_businesscontextname` |
| Application ↔ Data Object | `ax_dataobject_ax_application` | `ax_dataobject` | `ax_dataobjectid` | `ax_dataobjectname` |
| Application ↔ Interface (Provider) | `ax_interface_ax_applicationprovider` | `ax_interface` | `ax_interfaceid` | `ax_interfacename` |
| Application ↔ Interface (Consumer) | `ax_interface_ax_applicationconsumer` | `ax_interface` | `ax_interfaceid` | `ax_interfacename` |