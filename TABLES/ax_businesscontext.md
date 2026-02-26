# Business Context Table Documentation

**Logical Name:** `ax_businesscontext`
**Display Name:** Business Context
**Primary Key:** `ax_businesscontextid`
**Primary Name Field:** `ax_businesscontextname`
**Description:** Represents business contexts or scenarios
**Used In:** List pages, detail pages, home dashboard

## Fields
- `ax_businesscontextid` (Unique Identifier - GUID)
- `ax_businesscontextname` (Single line of text - Primary Name)
- `ax_alias` (Single line of text)
- `ax_description` (Multiple lines of text)
- `ax_subtype` (Choice/Option Set)
- `ax_plandate` (Date)
- `ax_phaseindate` (Date)
- `ax_activedate` (Date)
- `ax_phaseoutdate` (Date)
- `ax_endoflifedate` (Date)
- `modifiedon` (Date/Time - System)
- `createdon` (Date/Time - System)


### Business Context Relationships
- **Many-to-Many:**
  - Applications (via `ax_businesscontext_ax_application`)
  - Business Capabilities (via `ax_businesscapability_ax_businesscontex`)
  - IT Components (via `ax_itcomponent_ax_businesscontext`)
  - Organisations (via `ax_businesscontext_ax_organisation`)