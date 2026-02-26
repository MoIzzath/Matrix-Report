# Tech Capability Table Documentation

**Logical Name:** `ax_techcapability`
**Display Name:** Tech Capability
**Primary Key:** `ax_techcapabilityid`
**Primary Name Field:** `ax_techcapability1`
**Description:** Represents technical capabilities
**Used In:** List pages, detail pages, home dashboard

## Fields
- `ax_techcapabilityid` (Unique Identifier - GUID)
- `ax_techcapability1` (Single line of text - Primary Name)
- `ax_alias` (Single line of text)
- `ax_description` (Multiple lines of text)
- `ax_subtype` (Choice/Option Set)
- `ax_status` (Choice/Option Set)
- `ax_strategicimportance` (Choice/Option Set)
- `ax_currentmaturity` (Choice/Option Set)
- `ax_targetmaturity` (Choice/Option Set)
- `ax_maturitydescription` (Multiple lines of text)
- `ax_referencecatalog` (Single line of text)
- `ax_plan` (Date)
- `ax_phasein` (Date)
- `ax_active` (Date)
- `ax_phaseout` (Date)
- `ax_endoflife` (Date)
- `modifiedon` (Date/Time - System)
- `createdon` (Date/Time - System)


### Tech Capability Relationships
- **Many-to-Many:**
  - IT Components (via `ax_itcomponent_ax_techcapability`)