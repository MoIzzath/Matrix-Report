# Data Object Table Documentation

**Logical Name:** `ax_dataobject`
**Display Name:** Data Object
**Primary Key:** `ax_dataobjectid`
**Primary Name Field:** `ax_dataobjectname`
**Description:** Represents data objects that flow through interfaces
**Used In:** List pages, detail pages, home dashboard

## Fields

| Display Name                           | Logical Name                     | Data Type              |
| -------------------------------------- | -------------------------------- | ---------------------- |
| Active Date                            | ax_activedate                    | Date only              |
| Alias                                  | ax_alias                         | Single line of text    |
| Data Classification                    | ax_dataclassification            | Choice                 |
| Data Classification Description        | ax_dataclassificationdescription | Multiple lines of text |
| Data Object                            | ax_dataobjectid                  | Unique identifier      |
| Data Object Name (Primary name column) | ax_dataobjectname                | Single line of text    |
| Description                            | ax_description                   | Multiple lines of text |
| End of Life Date                       | ax_endoflifedate                 | Date only              |
| Parent Data Object                     | ax_parentdataobject              | Lookup                 |
| Phase In Date                          | ax_phaseindate                   | Date only              |
| Phase Out Date                         | ax_phaseoutdate                  | Date only              |
| Plan Date                              | ax_plandate                      | Date only              |

### Data Object Relationships
- **Many-to-Many:**
  - Applications (via `ax_dataobject_ax_application`)
  - Interfaces (via `ax_dataobject_ax_interface`)