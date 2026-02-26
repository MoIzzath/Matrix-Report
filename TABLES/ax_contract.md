# Contract Table Documentation

**Logical Name:** `ax_contract`
**Display Name:** Contract
**Primary Key:** `ax_contractid`
**Primary Name Field:** `ax_contractname`
**Description:** This table contains records of contract details. Contracts are associated with providers.
**Used In:** Provider detail pages

## Fields

| Display Name                        | Logical Name                    | Data Type              |
| ----------------------------------- | ------------------------------- | ---------------------- |
| Alias                               | ax_alias                        | Single line of text    |
| Annual Contract Value               | ax_annualcontractvalue          | Currency               |
| Annual Contract Value (Base)        | ax_annualcontractvalue_base     | Currency               |
| Auto-Renewal                        | ax_autorenewal                  | Yes/no                 |
| Cancellation Notice Period (Days)   | ax_cancellationnoticeperioddays | Whole number           |
| Contract                            | ax_contractid                   | Unique identifier      |
| Contract Name (Primary name column) | ax_contractname                 | Single line of text    |
| Contract Status                     | ax_contractstatus               | Choice                 |
| Contract Term (Years)               | ax_contracttermyears            | Whole number           |
| Description                         | ax_description                  | Multiple lines of text |
| End Date                            | ax_enddate                      | Date only              |
| Establishment Cost                  | ax_establishmentcost            | Currency               |
| Establishment Cost (Base)           | ax_establishmentcost_base       | Currency               |
| Parent Contract                     | ax_parentcontract               | Lookup                 |
| Product Category                    | ax_productcategory              | Choice                 |
| Provider                            | ax_provider                     | Lookup                 |
| Start Date                          | ax_startdate                    | Date only              |
| Total Contract Value                | ax_totalcontractvalue           | Currency               |
| Total Contract Value (Base)         | ax_totalcontractvalue_base      | Currency               |
