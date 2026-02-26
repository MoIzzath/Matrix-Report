# Organisation Table Documentation

**Logical Name:** `ax_organisation`
**Display Name:** Organisation
**Primary Key:** `ax_organisationid`
**Primary Name Field:** `ax_organisationname`
**Description:** Represents organizational units, teams, or departments
**Used In:** List pages, detail pages, home dashboard

## Fields
- `ax_organisationid` (Unique Identifier - GUID)
- `ax_organisationname` (Single line of text - Primary Name)
- `ax_alias` (Single line of text)
- `ax_description` (Multiple lines of text)
- `ax_subtype` (Choice/Option Set)
- `ax_party` (Choice/Option Set)
- `ax_addressline1` (Single line of text)
- `ax_addressline2` (Single line of text)
- `ax_building` (Single line of text)
- `ax_city` (Single line of text)
- `ax_stateregion` (Single line of text)
- `ax_postcode` (Single line of text)
- `ax_country` (Choice/Option Set)
- `ax_plandate` (Date)
- `ax_phaseindate` (Date)
- `ax_activedate` (Date)
- `ax_phaseoutdate` (Date)
- `ax_endoflifedate` (Date)
- `modifiedon` (Date/Time - System)
- `createdon` (Date/Time - System)


### Organisation Relationships
- **Many-to-Many:**
  - Applications (via `ax_application_ax_organisation`)
  - Business Capabilities (via `ax_businesscapability_ax_organisation`)
  - Business Contexts (via `ax_businesscontext_ax_organisation`)
  - IT Components (via `ax_itcomponent_ax_organisation`)